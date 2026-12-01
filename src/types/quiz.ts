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

export interface QuizSummary {
  id: string;
  levelNumber: 1 | 2 | 3;
  difficulty: QuizDifficulty;
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  topicsSummary: GrammarTopic[];
  questionCount: number;
  defaultTimeSec: number;
  sampleQuestions: Array<{
    id: string;
    question: string;
    topic: GrammarTopic;
    options: [string, string, string, string];
  }>;
}

export type RoomPhase =
  | 'LOBBY'
  | 'COUNTDOWN'
  | 'QUESTION'
  | 'QUESTION_RESULT'
  | 'FINAL_REPORT';

export interface PublicPlayer {
  id: string;
  name: string;
  avatar: string;
  score: number;
  streak: number;
  bestStreak: number;
  correctCount: number;
  answeredCurrent: boolean;
  lastPointsDelta: number;
  lastCorrect: boolean | null;
  connected: boolean;
  rank: number;
  avgResponseMs: number;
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

export interface PlayerAnswerRecord {
  questionIndex: number;
  questionId: string;
  topic: GrammarTopic;
  selectedIndex: number | null;
  correctIndex: number;
  isCorrect: boolean;
  pointsEarned: number;
  responseMs: number | null;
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
  myIsCorrect: boolean | null;
  myPointsEarned: number;
}

export interface FinalReportPayload {
  quizId: string;
  quizTitle: string;
  difficulty: QuizDifficulty;
  completedAt: number;
  totalQuestions: number;
  rankings: PublicPlayer[];
  topicStats: TopicStat[];
  myTopicStats: TopicStat[] | null;
  questionBreakdown: QuestionBreakdownItem[];
}

export interface PublicRoomState {
  pin: string;
  quizId: string;
  quizTitle: string;
  difficulty: QuizDifficulty;
  hostName: string;
  phase: RoomPhase;
  currentQuestionIndex: number;
  totalQuestions: number;
  countdownEndsAt: number | null;
  players: PublicPlayer[];
  answeredCount: number;
  totalPlayers: number;
  activeQuestion: ActiveQuestionPayload | null;
  questionResult: QuestionResultPayload | null;
  finalReport: FinalReportPayload | null;
  myPlayerId: string | null;
  mySelectedOption: number | null;
  isHost: boolean;
}

export interface OpenRoomInfo {
  pin: string;
  levelNumber: 1 | 2 | 3;
  quizId: string;
  quizTitle: string;
  difficulty: QuizDifficulty;
  hostName: string;
  phase: RoomPhase;
  playerCount: number;
  hostConnected: boolean;
  createdAt: number;
}

export interface HistoricalMatchRecord {
  id: string;
  pin: string;
  quizId: string;
  quizTitle: string;
  difficulty: QuizDifficulty;
  completedAt: number;
  playerCount: number;
  topPlayers: Array<{
    name: string;
    avatar: string;
    score: number;
    correctCount: number;
    totalQuestions: number;
    rank: number;
  }>;
}
