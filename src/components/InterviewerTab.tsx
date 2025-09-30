import { useState, useEffect } from 'react';
import { Users, Award, Clock, FileText, X, MessageSquare } from 'lucide-react';
import type { Candidate, ChatMessage, Answer, Question } from '../types';
import { storage } from '../storage';

interface Props {
  refreshKey: number;
}

export default function InterviewerTab({ refreshKey }: Props) {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [candidateMessages, setCandidateMessages] = useState<ChatMessage[]>([]);
  const [candidateAnswers, setCandidateAnswers] = useState<Answer[]>([]);
  const [candidateQuestions, setCandidateQuestions] = useState<Question[]>([]);

  useEffect(() => {
    loadCandidates();
  }, [refreshKey]);

  const loadCandidates = () => {
    const allCandidates = storage.getCandidates();
    const sorted = allCandidates.sort((a, b) => b.totalScore - a.totalScore);
    setCandidates(sorted);
  };

  const handleCandidateClick = (candidate: Candidate) => {
    setSelectedCandidate(candidate);
    const messages = storage.getChatMessages(candidate.id);
    const answers = storage.getAnswers(candidate.id);
    const questions = storage.getQuestions(candidate.id);
    setCandidateMessages(messages);
    setCandidateAnswers(answers);
    setCandidateQuestions(questions);
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800',
      collecting_info: 'bg-blue-100 text-blue-800',
      in_progress: 'bg-orange-100 text-orange-800',
      completed: 'bg-green-100 text-green-800',
      paused: 'bg-gray-100 text-gray-800',
    };

    const labels = {
      pending: 'Pending',
      collecting_info: 'Collecting Info',
      in_progress: 'In Progress',
      completed: 'Completed',
      paused: 'Paused',
    };

    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${styles[status as keyof typeof styles] || styles.pending}`}>
        {labels[status as keyof typeof labels] || status}
      </span>
    );
  };

  const getScoreColor = (score: number) => {
    const percentage = (score / 120) * 100;
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 65) return 'text-blue-600';
    if (percentage >= 50) return 'text-orange-600';
    return 'text-red-600';
  };

  if (selectedCandidate) {
    return (
      <div className="flex flex-col h-full bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="bg-white border-b border-gray-200 px-6 py-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSelectedCandidate(null)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
              <div>
                <h2 className="text-xl font-bold text-gray-800">{selectedCandidate.name}</h2>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-sm text-gray-600">{selectedCandidate.email}</span>
                  {selectedCandidate.phone && (
                    <span className="text-sm text-gray-600">• {selectedCandidate.phone}</span>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {getStatusBadge(selectedCandidate.status)}
              <div className="text-right">
                <div className={`text-3xl font-bold ${getScoreColor(selectedCandidate.totalScore)}`}>
                  {selectedCandidate.totalScore}
                </div>
                <div className="text-xs text-gray-500">out of 120</div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {selectedCandidate.summary && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
                <Award className="w-5 h-5 text-blue-600" />
                AI Summary
              </h3>
              <p className="text-gray-700 leading-relaxed">{selectedCandidate.summary}</p>
            </div>
          )}

          {candidateQuestions.length > 0 && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" />
                Questions & Answers
              </h3>
              <div className="space-y-4">
                {candidateQuestions.map((question, index) => {
                  const answer = candidateAnswers.find(a => a.questionId === question.id);
                  return (
                    <div key={question.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold text-gray-800">Q{index + 1}</span>
                            <span className={`px-2 py-0.5 rounded text-xs font-semibold ${
                              question.difficulty === 'easy' ? 'bg-green-100 text-green-800' :
                              question.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {question.difficulty.toUpperCase()}
                            </span>
                            <span className="text-xs text-gray-500 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {question.timeLimit}s
                            </span>
                          </div>
                          <p className="text-gray-700 mb-3">{question.questionText}</p>
                        </div>
                      </div>
                      {answer && (
                        <div className="bg-gray-50 rounded-lg p-3 mt-2">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-semibold text-gray-700">Answer:</span>
                            <div className="flex items-center gap-3">
                              <span className="text-xs text-gray-500">Time: {answer.timeTaken}s</span>
                              <span className={`font-bold ${getScoreColor(answer.score)}`}>
                                Score: {answer.score}
                              </span>
                            </div>
                          </div>
                          <p className="text-gray-700 text-sm mb-2">{answer.answerText}</p>
                          {answer.feedback && (
                            <p className="text-xs text-gray-600 italic border-l-2 border-blue-400 pl-2">
                              {answer.feedback}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-blue-600" />
              Full Chat History
            </h3>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {candidateMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`p-3 rounded-lg ${
                    msg.role === 'user'
                      ? 'bg-blue-50 border-l-4 border-blue-600'
                      : msg.role === 'system'
                      ? 'bg-gray-50 border-l-4 border-gray-400'
                      : 'bg-slate-50 border-l-4 border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-semibold text-gray-600 uppercase">{msg.role}</span>
                    <span className="text-xs text-gray-500">
                      {new Date(msg.createdAt).toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">{msg.content}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="bg-white border-b border-gray-200 px-6 py-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Users className="w-6 h-6 text-blue-600" />
            <h2 className="text-xl font-bold text-gray-800">Interviewer Dashboard</h2>
          </div>
          <div className="text-sm text-gray-600">
            Total Candidates: <span className="font-semibold">{candidates.length}</span>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {candidates.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <Users className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No Candidates Yet</h3>
            <p className="text-gray-500">Candidates will appear here once they start their interviews</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {candidates.map((candidate, index) => (
              <div
                key={candidate.id}
                onClick={() => handleCandidateClick(candidate)}
                className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all cursor-pointer p-6 border-l-4"
                style={{
                  borderLeftColor: index === 0 ? '#10b981' : index === 1 ? '#3b82f6' : index === 2 ? '#f59e0b' : '#6b7280'
                }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 flex-1">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                      #{index + 1}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-gray-800">{candidate.name || 'Unknown'}</h3>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-sm text-gray-600">{candidate.email}</span>
                        {candidate.phone && (
                          <span className="text-sm text-gray-500">• {candidate.phone}</span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 mt-2">
                        {getStatusBadge(candidate.status)}
                        {candidate.status === 'in_progress' && (
                          <span className="text-xs text-gray-500">
                            Question {candidate.currentQuestionIndex}/6
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-4xl font-bold ${getScoreColor(candidate.totalScore)}`}>
                      {candidate.totalScore}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">out of 120</div>
                    <div className="text-xs text-gray-400 mt-2">
                      {new Date(candidate.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}