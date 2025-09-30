import { useState, useEffect, useRef } from 'react';
import { Upload, Send, Clock } from 'lucide-react';
import type { Candidate, ChatMessage, Question, Answer } from '../types';
import { storage } from '../storage';
import { parseResume } from '../resumeParser';
import { generateQuestion, getTimeLimit, getDifficulty, scoreAnswer, generateFeedback, generateSummary } from '../ai';

interface Props {
  candidateId: string | null;
  onCandidateChange: (id: string) => void;
}

export default function IntervieweeTab({ candidateId, onCandidateChange }: Props) {
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [isAnswering, setIsAnswering] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    if (candidateId) {
      const existingCandidate = storage.getCandidate(candidateId);
      if (existingCandidate) {
        setCandidate(existingCandidate);
        const existingMessages = storage.getChatMessages(candidateId);
        setMessages(existingMessages);

        if (existingCandidate.status === 'in_progress') {
          loadCurrentQuestion(existingCandidate);
        }
      }
    }
  }, [candidateId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  const loadCurrentQuestion = (cand: Candidate) => {
    const questions = storage.getQuestions(cand.id);
    const currentQ = questions[cand.currentQuestionIndex];

    if (currentQ) {
      setCurrentQuestion(currentQ);
      setTimeRemaining(currentQ.timeLimit);
      setIsAnswering(true);
      startTimer(currentQ.timeLimit);
      startTimeRef.current = Date.now();
    } else if (cand.currentQuestionIndex < 6) {
      askNextQuestion(cand);
    }
  };

  const startTimer = (initialTime: number) => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    let remaining = initialTime;
    setTimeRemaining(remaining);

    timerRef.current = setInterval(() => {
      remaining -= 1;
      setTimeRemaining(remaining);

      if (remaining <= 0) {
        if (timerRef.current) {
          clearInterval(timerRef.current);
        }
        handleTimeUp();
      }
    }, 1000);
  };

  const handleTimeUp = () => {
    submitAnswer('');
  };

  const addMessage = (role: 'user' | 'assistant' | 'system', content: string, cand: Candidate) => {
    const message: ChatMessage = {
      id: crypto.randomUUID(),
      candidateId: cand.id,
      role,
      content,
      createdAt: new Date().toISOString(),
    };
    storage.saveChatMessage(message);
    setMessages(prev => [...prev, message]);
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      alert('Please upload a PDF file');
      return;
    }

    setIsUploading(true);

    try {
      const parsedData = await parseResume(file);

      const newCandidate: Candidate = {
        id: crypto.randomUUID(),
        name: parsedData.name || '',
        email: parsedData.email || '',
        phone: parsedData.phone || '',
        resumeUrl: file.name,
        totalScore: 0,
        status: parsedData.name && parsedData.email ? 'pending' : 'collecting_info',
        currentQuestionIndex: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      storage.saveCandidate(newCandidate);
      storage.setCurrentCandidateId(newCandidate.id);
      setCandidate(newCandidate);
      onCandidateChange(newCandidate.id);

      addMessage('system', `Resume uploaded successfully! ${file.name}`, newCandidate);

      if (!parsedData.name || !parsedData.email) {
        setTimeout(() => {
          collectMissingInfo(newCandidate, parsedData);
        }, 500);
      } else {
        setTimeout(() => {
          startInterview(newCandidate);
        }, 500);
      }
    } catch (error) {
      alert('Failed to parse resume. Please try again.');
      console.error(error);
    } finally {
      setIsUploading(false);
    }
  };

  const collectMissingInfo = (cand: Candidate, parsedData: { name: string; email: string; phone: string }) => {
    if (!parsedData.name) {
      addMessage('assistant', 'I couldn\'t find your name in the resume. Please enter your full name:', cand);
    } else if (!parsedData.email) {
      addMessage('assistant', 'I couldn\'t find your email in the resume. Please enter your email address:', cand);
    } else if (!parsedData.phone) {
      addMessage('assistant', 'I couldn\'t find your phone number in the resume. Please enter your phone number:', cand);
    }
  };

  const handleSendMessage = () => {
    if (!inputValue.trim() || !candidate) return;

    if (isAnswering && currentQuestion) {
      submitAnswer(inputValue.trim());
      setInputValue('');
      return;
    }

    addMessage('user', inputValue.trim(), candidate);

    if (candidate.status === 'collecting_info') {
      handleInfoCollection(inputValue.trim());
    }

    setInputValue('');
  };

  const handleInfoCollection = (value: string) => {
    if (!candidate) return;

    const updatedCandidate = { ...candidate };

    if (!candidate.name) {
      updatedCandidate.name = value;
      storage.saveCandidate(updatedCandidate);
      setCandidate(updatedCandidate);

      if (!candidate.email) {
        setTimeout(() => {
          addMessage('assistant', 'Thank you! Now, please enter your email address:', updatedCandidate);
        }, 300);
      } else if (!candidate.phone) {
        setTimeout(() => {
          addMessage('assistant', 'Great! Lastly, please enter your phone number:', updatedCandidate);
        }, 300);
      } else {
        setTimeout(() => startInterview(updatedCandidate), 300);
      }
    } else if (!candidate.email) {
      updatedCandidate.email = value;
      storage.saveCandidate(updatedCandidate);
      setCandidate(updatedCandidate);

      if (!candidate.phone) {
        setTimeout(() => {
          addMessage('assistant', 'Perfect! Lastly, please enter your phone number:', updatedCandidate);
        }, 300);
      } else {
        setTimeout(() => startInterview(updatedCandidate), 300);
      }
    } else if (!candidate.phone) {
      updatedCandidate.phone = value;
      storage.saveCandidate(updatedCandidate);
      setCandidate(updatedCandidate);

      setTimeout(() => startInterview(updatedCandidate), 300);
    }
  };

  const startInterview = (cand: Candidate) => {
    const updatedCandidate = { ...cand, status: 'in_progress' as const };
    storage.saveCandidate(updatedCandidate);
    setCandidate(updatedCandidate);

    addMessage('assistant', `Great! Let's begin your Full Stack Developer interview. You'll answer 6 questions: 2 Easy, 2 Medium, and 2 Hard. Each question has a time limit. Good luck!`, updatedCandidate);

    setTimeout(() => {
      askNextQuestion(updatedCandidate);
    }, 1000);
  };

  const askNextQuestion = (cand: Candidate) => {
    const questionNumber = cand.currentQuestionIndex + 1;

    if (questionNumber > 6) {
      completeInterview(cand);
      return;
    }

    const difficulty = getDifficulty(questionNumber);
    const questionText = generateQuestion(difficulty, questionNumber);
    const timeLimit = getTimeLimit(difficulty);

    const question: Question = {
      id: crypto.randomUUID(),
      candidateId: cand.id,
      questionText,
      difficulty,
      questionNumber,
      timeLimit,
      createdAt: new Date().toISOString(),
    };

    storage.saveQuestion(question);
    setCurrentQuestion(question);
    setTimeRemaining(timeLimit);
    setIsAnswering(true);

    addMessage('assistant', `**Question ${questionNumber} (${difficulty.toUpperCase()}) - ${timeLimit}s**\n\n${questionText}`, cand);

    startTimer(timeLimit);
    startTimeRef.current = Date.now();
  };

  const submitAnswer = (answerText: string) => {
    if (!candidate || !currentQuestion) return;

    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    const timeTaken = Math.floor((Date.now() - startTimeRef.current) / 1000);
    const score = scoreAnswer(answerText, currentQuestion.difficulty, timeTaken, currentQuestion.timeLimit);
    const feedback = generateFeedback(score, currentQuestion.difficulty);

    const answer: Answer = {
      id: crypto.randomUUID(),
      questionId: currentQuestion.id,
      candidateId: candidate.id,
      answerText: answerText || '(No answer provided)',
      timeTaken,
      score,
      feedback,
      createdAt: new Date().toISOString(),
    };

    storage.saveAnswer(answer);

    if (answerText) {
      addMessage('user', answerText, candidate);
    } else {
      addMessage('system', '⏱️ Time\'s up!', candidate);
    }

    setTimeout(() => {
      addMessage('assistant', `${feedback} (Score: ${score})`, candidate);

      const updatedCandidate = {
        ...candidate,
        currentQuestionIndex: candidate.currentQuestionIndex + 1,
        totalScore: candidate.totalScore + score,
      };

      storage.saveCandidate(updatedCandidate);
      setCandidate(updatedCandidate);
      setIsAnswering(false);
      setCurrentQuestion(null);
      setTimeRemaining(null);

      setTimeout(() => {
        askNextQuestion(updatedCandidate);
      }, 1500);
    }, 500);
  };

  const completeInterview = (cand: Candidate) => {
    const answers = storage.getAnswers(cand.id);
    const summary = generateSummary(cand, answers);

    const completedCandidate = {
      ...cand,
      status: 'completed' as const,
      summary,
    };

    storage.saveCandidate(completedCandidate);
    setCandidate(completedCandidate);

    addMessage('assistant', `🎉 Interview completed!\n\n**Final Score: ${cand.totalScore}/120**\n\n${summary}`, completedCandidate);
  };

  if (!candidate) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Upload className="w-10 h-10 text-blue-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-3">Welcome to AI Interview</h2>
          <p className="text-gray-600 mb-8">Upload your resume (PDF) to begin your Full Stack Developer interview</p>

          <label className="block">
            <input
              type="file"
              accept=".pdf"
              onChange={handleFileUpload}
              disabled={isUploading}
              className="hidden"
            />
            <div className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 px-8 rounded-xl cursor-pointer transition-colors inline-block">
              {isUploading ? 'Processing...' : 'Upload Resume'}
            </div>
          </label>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="bg-white border-b border-gray-200 px-6 py-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-800">{candidate.name || 'Candidate'}</h2>
            <p className="text-sm text-gray-500">{candidate.email}</p>
          </div>
          {candidate.status === 'in_progress' && timeRemaining !== null && (
            <div className="flex items-center gap-2 bg-orange-50 px-4 py-2 rounded-lg">
              <Clock className="w-5 h-5 text-orange-600" />
              <span className={`font-mono text-lg font-bold ${timeRemaining <= 5 ? 'text-red-600' : 'text-orange-600'}`}>
                {timeRemaining}s
              </span>
            </div>
          )}
        </div>
        {candidate.status === 'in_progress' && (
          <div className="mt-3">
            <div className="flex justify-between text-xs text-gray-600 mb-1">
              <span>Progress</span>
              <span>{candidate.currentQuestionIndex}/6 questions</span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 transition-all duration-300"
                style={{ width: `${(candidate.currentQuestionIndex / 6) * 100}%` }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-2xl rounded-2xl px-5 py-3 ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white'
                  : msg.role === 'system'
                  ? 'bg-gray-200 text-gray-700 text-sm'
                  : 'bg-white text-gray-800 shadow-md'
              }`}
            >
              <div className="whitespace-pre-wrap break-words">{msg.content}</div>
            </div>
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

      {candidate.status !== 'completed' && (
        <div className="bg-white border-t border-gray-200 px-6 py-4 shadow-lg">
          <div className="flex gap-3">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder={isAnswering ? 'Type your answer...' : 'Type your response...'}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={candidate.status === 'completed'}
            />
            <button
              onClick={handleSendMessage}
              disabled={!inputValue.trim() || candidate.status === 'completed'}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white p-3 rounded-xl transition-colors"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}