import type { DifficultyLevel, Candidate, Answer } from './types';

const QUESTIONS_POOL = {
  easy: [
    'What is the difference between var, let, and const in JavaScript?',
    'Explain what React hooks are and name three commonly used hooks.',
    'What is the purpose of package.json in a Node.js project?',
    'Describe the difference between == and === in JavaScript.',
    'What is the Virtual DOM in React and why is it useful?',
  ],
  medium: [
    'Explain how async/await works in JavaScript and how it differs from Promises.',
    'What is the useEffect hook in React? Provide an example of when you would use it.',
    'Describe REST API principles and the purpose of different HTTP methods (GET, POST, PUT, DELETE).',
    'What is middleware in Express.js? Give an example of how you would use it.',
    'Explain the concept of closures in JavaScript with an example.',
  ],
  hard: [
    'Design a scalable architecture for a real-time chat application using React and Node.js. What technologies would you use and why?',
    'Explain how you would implement authentication and authorization in a full-stack application. Discuss JWT tokens, session management, and security best practices.',
    'Describe the differences between server-side rendering (SSR) and client-side rendering (CSR). When would you choose one over the other?',
    'How would you optimize the performance of a React application? Discuss at least 5 different techniques.',
    'Explain database indexing, query optimization, and how you would handle a slow-performing database query in production.',
  ],
};

export const generateQuestion = (difficulty: DifficultyLevel, questionNumber: number): string => {
  const pool = QUESTIONS_POOL[difficulty];
  const index = (questionNumber - 1) % pool.length;
  return pool[index];
};

export const getTimeLimit = (difficulty: DifficultyLevel): number => {
  switch (difficulty) {
    case 'easy':
      return 20;
    case 'medium':
      return 60;
    case 'hard':
      return 120;
  }
};

export const getDifficulty = (questionNumber: number): DifficultyLevel => {
  if (questionNumber <= 2) return 'easy';
  if (questionNumber <= 4) return 'medium';
  return 'hard';
};

export const scoreAnswer = (answer: string, difficulty: DifficultyLevel, timeTaken: number, timeLimit: number): number => {
  const answerLength = answer.trim().length;

  if (answerLength === 0) return 0;

  let baseScore = 0;
  if (difficulty === 'easy') {
    baseScore = answerLength > 50 ? 10 : 5;
  } else if (difficulty === 'medium') {
    baseScore = answerLength > 100 ? 15 : 10;
  } else {
    baseScore = answerLength > 200 ? 20 : 15;
  }

  const timeRatio = timeTaken / timeLimit;
  const timeBonus = timeRatio < 0.5 ? 5 : timeRatio < 0.8 ? 3 : 0;

  return Math.min(baseScore + timeBonus, difficulty === 'easy' ? 15 : difficulty === 'medium' ? 20 : 25);
};

export const generateFeedback = (score: number, difficulty: DifficultyLevel): string => {
  const maxScore = difficulty === 'easy' ? 15 : difficulty === 'medium' ? 20 : 25;
  const percentage = (score / maxScore) * 100;

  if (percentage >= 80) {
    return 'Excellent answer! You demonstrated strong understanding of the concept.';
  } else if (percentage >= 60) {
    return 'Good answer. You covered the main points but could provide more detail.';
  } else if (percentage >= 40) {
    return 'Adequate answer. Consider elaborating more on key concepts.';
  } else {
    return 'Your answer needs more depth. Review this topic for better understanding.';
  }
};

export const generateSummary = (candidate: Candidate, answers: Answer[]): string => {
  const totalScore = answers.reduce((sum, a) => sum + a.score, 0);
  const maxScore = 120;
  const percentage = Math.round((totalScore / maxScore) * 100);

  let performance = '';
  if (percentage >= 80) {
    performance = 'Outstanding';
  } else if (percentage >= 65) {
    performance = 'Strong';
  } else if (percentage >= 50) {
    performance = 'Satisfactory';
  } else {
    performance = 'Needs Improvement';
  }

  const easyAnswers = answers.filter(a => {
    const qNum = answers.indexOf(a) + 1;
    return qNum <= 2;
  });
  const mediumAnswers = answers.filter(a => {
    const qNum = answers.indexOf(a) + 1;
    return qNum > 2 && qNum <= 4;
  });
  const hardAnswers = answers.filter(a => {
    const qNum = answers.indexOf(a) + 1;
    return qNum > 4;
  });

  const easyScore = easyAnswers.reduce((sum, a) => sum + a.score, 0);
  const mediumScore = mediumAnswers.reduce((sum, a) => sum + a.score, 0);
  const hardScore = hardAnswers.reduce((sum, a) => sum + a.score, 0);

  return `${performance} performance with ${percentage}% overall score. Easy questions: ${easyScore}/30, Medium: ${mediumScore}/40, Hard: ${hardScore}/50. ${candidate.name} showed ${percentage >= 65 ? 'good technical knowledge' : 'basic understanding'} of full-stack development concepts.`;
};