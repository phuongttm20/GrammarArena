export type QuizDifficulty = 'Cơ bản' | 'Trung cấp' | 'Nâng cao';

export type GrammarTopic =
  | 'Hiện tại đơn'
  | 'Hiện tại tiếp diễn'
  | 'Hiện tại hoàn thành'
  | 'Quá khứ đơn'
  | 'Quá khứ tiếp diễn'
  | 'Tương lai đơn'
  | 'Đại từ sở hữu'
  | 'Từ vựng ăn uống';

export interface QuizQuestion {
  id: string;
  question: string;
  topic: GrammarTopic;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  timeLimitSec: number;
  explanationVi: string;
}

export interface QuizDefinition {
  id: string;
  levelNumber: 1 | 2 | 3;
  difficulty: QuizDifficulty;
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  topicsSummary: GrammarTopic[];
  defaultTimeSec: number;
  questions: QuizQuestion[];
}

export type GamePhase =
  | 'COUNTDOWN'
  | 'QUESTION'
  | 'QUESTION_RESULT'
  | 'FINAL_REPORT';

export interface RankedPlayer {
  id: string;
  name: string;
  avatar: string;
  score: number;
  streak: number;
  bestStreak: number;
  correctCount: number;
  lastPointsDelta: number;
  lastCorrect: boolean | null;
  rank: number;
  avgResponseMs: number;
  isCurrentPlayer: boolean;
  isBenchmark?: boolean;
}

export interface ActiveQuestionPayload {
  index: number;
  total: number;
  id: string;
  question: string;
  topic: GrammarTopic;
  options: [string, string, string, string];
  timeLimitSec: number;
  startedAt: number;
  endsAt: number;
}

export interface QuestionResultPayload {
  index: number;
  total: number;
  question: string;
  topic: GrammarTopic;
  options: [string, string, string, string];
  correctIndex: number;
  explanationVi: string;
  optionCounts: [number, number, number, number];
  totalAnswered: number;
}

export interface TopicStat {
  topic: GrammarTopic;
  totalAttempts: number;
  correctAttempts: number;
  accuracyPercent: number;
}

export interface QuestionBreakdownItem {
  questionIndex: number;
  question: string;
  topic: GrammarTopic;
  options: [string, string, string, string];
  correctIndex: number;
  explanationVi: string;
  optionCounts: [number, number, number, number];
  classAccuracyPercent: number;
  mySelectedIndex: number | null;
  myIsCorrect: boolean;
  myPointsEarned: number;
  myResponseMs: number | null;
}

export interface FinalReportPayload {
  quizId: string;
  quizTitle: string;
  difficulty: QuizDifficulty;
  completedAt: number;
  totalQuestions: number;
  rankings: RankedPlayer[];
  myTopicStats: TopicStat[];
  questionBreakdown: QuestionBreakdownItem[];
}

export interface LocalGameState {
  quizId: string;
  quizTitle: string;
  difficulty: QuizDifficulty;
  phase: GamePhase;
  currentQuestionIndex: number;
  totalQuestions: number;
  countdownEndsAt: number | null;
  players: RankedPlayer[];
  activeQuestion: ActiveQuestionPayload | null;
  questionResult: QuestionResultPayload | null;
  finalReport: FinalReportPayload | null;
  myPlayerId: string;
  mySelectedOption: number | null;
}

export interface SavedLeaderboardEntry {
  id: string;
  quizId: string;
  quizTitle: string;
  difficulty: QuizDifficulty;
  name: string;
  avatar: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  bestStreak: number;
  avgResponseMs: number;
  completedAt: number;
}
