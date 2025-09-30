export type DifficultyLevel = 'easy' | 'medium' | 'hard';
export type InterviewStatus = 'pending' | 'collecting_info' | 'in_progress' | 'completed' | 'paused';
export type MessageRole = 'user' | 'assistant' | 'system';

export interface Candidate {
  id: string;
  name: string;
  email: string;
  phone: string;
  resumeUrl?: string;
  totalScore: number;
  summary?: string;
  status: InterviewStatus;
  currentQuestionIndex: number;
  createdAt: string;
  updatedAt: string;
}

export interface Question {
  id: string;
  candidateId: string;
  questionText: string;
  difficulty: DifficultyLevel;
  questionNumber: number;
  timeLimit: number;
  createdAt: string;
}

export interface Answer {
  id: string;
  questionId: string;
  candidateId: string;
  answerText: string;
  timeTaken: number;
  score: number;
  feedback?: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  candidateId: string;
  role: MessageRole;
  content: string;
  createdAt: string;
}