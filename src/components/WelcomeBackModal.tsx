import { AlertCircle } from 'lucide-react';
import type { Candidate } from '../types';

interface Props {
  candidate: Candidate;
  onResume: () => void;
  onStartNew: () => void;
}

export default function WelcomeBackModal({ candidate, onResume, onStartNew }: Props) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 animate-fadeIn">
        <div className="flex items-center justify-center mb-6">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
            <AlertCircle className="w-8 h-8 text-blue-600" />
          </div>
        </div>

        <h2 className="text-2xl font-bold text-gray-800 text-center mb-3">
          Welcome Back!
        </h2>

        <p className="text-gray-600 text-center mb-6">
          You have an interview in progress. Would you like to continue where you left off?
        </p>

        <div className="bg-slate-50 rounded-xl p-4 mb-6">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Name:</span>
              <span className="font-semibold text-gray-800">{candidate.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Email:</span>
              <span className="font-semibold text-gray-800">{candidate.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Progress:</span>
              <span className="font-semibold text-gray-800">
                {candidate.currentQuestionIndex}/6 questions
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Current Score:</span>
              <span className="font-semibold text-blue-600">
                {candidate.totalScore}/120
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <button
            onClick={onResume}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-xl transition-colors"
          >
            Continue Interview
          </button>
          <button
            onClick={onStartNew}
            className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-3 px-6 rounded-xl transition-colors"
          >
            Start New Interview
          </button>
        </div>
      </div>
    </div>
  );
}