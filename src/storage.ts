import type { Candidate, Question, Answer, ChatMessage } from './types';

const STORAGE_KEYS = {
  CANDIDATES: 'interview_candidates',
  QUESTIONS: 'interview_questions',
  ANSWERS: 'interview_answers',
  CHAT_MESSAGES: 'interview_chat_messages',
  CURRENT_CANDIDATE: 'current_candidate_id',
};

export const storage = {
  getCandidates: (): Candidate[] => {
    const data = localStorage.getItem(STORAGE_KEYS.CANDIDATES);
    return data ? JSON.parse(data) : [];
  },

  saveCandidates: (candidates: Candidate[]): void => {
    localStorage.setItem(STORAGE_KEYS.CANDIDATES, JSON.stringify(candidates));
  },

  getCandidate: (id: string): Candidate | undefined => {
    const candidates = storage.getCandidates();
    return candidates.find(c => c.id === id);
  },

  saveCandidate: (candidate: Candidate): void => {
    const candidates = storage.getCandidates();
    const index = candidates.findIndex(c => c.id === candidate.id);
    if (index >= 0) {
      candidates[index] = { ...candidate, updatedAt: new Date().toISOString() };
    } else {
      candidates.push(candidate);
    }
    storage.saveCandidates(candidates);
  },

  getQuestions: (candidateId?: string): Question[] => {
    const data = localStorage.getItem(STORAGE_KEYS.QUESTIONS);
    const questions: Question[] = data ? JSON.parse(data) : [];
    return candidateId ? questions.filter(q => q.candidateId === candidateId) : questions;
  },

  saveQuestion: (question: Question): void => {
    const questions = storage.getQuestions();
    questions.push(question);
    localStorage.setItem(STORAGE_KEYS.QUESTIONS, JSON.stringify(questions));
  },

  getAnswers: (candidateId?: string): Answer[] => {
    const data = localStorage.getItem(STORAGE_KEYS.ANSWERS);
    const answers: Answer[] = data ? JSON.parse(data) : [];
    return candidateId ? answers.filter(a => a.candidateId === candidateId) : answers;
  },

  saveAnswer: (answer: Answer): void => {
    const answers = storage.getAnswers();
    answers.push(answer);
    localStorage.setItem(STORAGE_KEYS.ANSWERS, JSON.stringify(answers));
  },

  getChatMessages: (candidateId: string): ChatMessage[] => {
    const data = localStorage.getItem(STORAGE_KEYS.CHAT_MESSAGES);
    const messages: ChatMessage[] = data ? JSON.parse(data) : [];
    return messages.filter(m => m.candidateId === candidateId);
  },

  saveChatMessage: (message: ChatMessage): void => {
    const messages = storage.getChatMessages(message.candidateId);
    const allMessages = localStorage.getItem(STORAGE_KEYS.CHAT_MESSAGES);
    const allMessagesArray: ChatMessage[] = allMessages ? JSON.parse(allMessages) : [];
    allMessagesArray.push(message);
    localStorage.setItem(STORAGE_KEYS.CHAT_MESSAGES, JSON.stringify(allMessagesArray));
  },

  getCurrentCandidateId: (): string | null => {
    return localStorage.getItem(STORAGE_KEYS.CURRENT_CANDIDATE);
  },

  setCurrentCandidateId: (id: string | null): void => {
    if (id) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_CANDIDATE, id);
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_CANDIDATE);
    }
  },
};