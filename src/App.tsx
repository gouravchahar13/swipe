import { useState, useEffect } from 'react';
import { CircleUser as UserCircle, Briefcase } from 'lucide-react';
import IntervieweeTab from './components/IntervieweeTab';
import InterviewerTab from './components/InterviewerTab';
import WelcomeBackModal from './components/WelcomeBackModal';
import { storage } from './storage';
import type { Candidate } from './types';

function App() {
  const [activeTab, setActiveTab] = useState<'interviewee' | 'interviewer'>('interviewee');
  const [currentCandidateId, setCurrentCandidateId] = useState<string | null>(null);
  const [showWelcomeBack, setShowWelcomeBack] = useState(false);
  const [pausedCandidate, setPausedCandidate] = useState<Candidate | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const savedCandidateId = storage.getCurrentCandidateId();
    if (savedCandidateId) {
      const candidate = storage.getCandidate(savedCandidateId);
      if (candidate && (candidate.status === 'in_progress' || candidate.status === 'paused' || candidate.status === 'collecting_info')) {
        setPausedCandidate(candidate);
        setShowWelcomeBack(true);
      }
    }
  }, []);

  const handleResumeInterview = () => {
    if (pausedCandidate) {
      setCurrentCandidateId(pausedCandidate.id);
      setActiveTab('interviewee');
      setShowWelcomeBack(false);
    }
  };

  const handleStartNewInterview = () => {
    storage.setCurrentCandidateId(null);
    setCurrentCandidateId(null);
    setPausedCandidate(null);
    setShowWelcomeBack(false);
    setActiveTab('interviewee');
  };

  const handleCandidateChange = (id: string) => {
    setCurrentCandidateId(id);
    setRefreshKey(prev => prev + 1);
  };

  const handleTabChange = (tab: 'interviewee' | 'interviewer') => {
    setActiveTab(tab);
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {showWelcomeBack && pausedCandidate && (
        <WelcomeBackModal
          candidate={pausedCandidate}
          onResume={handleResumeInterview}
          onStartNew={handleStartNewInterview}
        />
      )}

      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-full px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">AI Interview Assistant</h1>
              <p className="text-sm text-gray-600 mt-1">Full Stack Developer Position</p>
            </div>
            <div className="flex gap-2 bg-gray-100 p-1 rounded-xl">
              <button
                onClick={() => handleTabChange('interviewee')}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-semibold transition-all ${
                  activeTab === 'interviewee'
                    ? 'bg-white text-blue-600 shadow-md'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                <UserCircle className="w-5 h-5" />
                Interviewee
              </button>
              <button
                onClick={() => handleTabChange('interviewer')}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-semibold transition-all ${
                  activeTab === 'interviewer'
                    ? 'bg-white text-blue-600 shadow-md'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                <Briefcase className="w-5 h-5" />
                Interviewer
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-hidden">
        {activeTab === 'interviewee' ? (
          <IntervieweeTab
            candidateId={currentCandidateId}
            onCandidateChange={handleCandidateChange}
          />
        ) : (
          <InterviewerTab refreshKey={refreshKey} />
        )}
      </main>
    </div>
  );
}

export default App;
