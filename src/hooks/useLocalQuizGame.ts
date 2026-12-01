import { useCallback, useEffect, useRef, useState } from 'react';
import { QUIZZES } from '../data/quizzes.ts';
import type {
  FinalReportPayload,
  GrammarTopic,
  LocalGameState,
  QuestionBreakdownItem,
  QuizDefinition,
  RankedPlayer,
  SavedLeaderboardEntry,
  TopicStat,
} from '../types/quiz.ts';

const STORAGE_KEY = 'grammar_arena_leaderboard_v1';

interface BenchmarkProfile {
  id: string;
  name: string;
  avatar: string;
  skillRate: number;
  avgSpeedRatio: number;
}

const CLASS_BENCHMARKS: BenchmarkProfile[] = [
  { id: 'bm-1', name: 'Minh Anh', avatar: '🦊', skillRate: 0.92, avgSpeedRatio: 0.78 },
  { id: 'bm-2', name: 'Gia Bảo', avatar: '🦁', skillRate: 0.84, avgSpeedRatio: 0.72 },
  { id: 'bm-3', name: 'Thảo Vy', avatar: '🐼', skillRate: 0.76, avgSpeedRatio: 0.68 },
  { id: 'bm-4', name: 'Hoàng Nam', avatar: '☕', skillRate: 0.68, avgSpeedRatio: 0.64 },
  { id: 'bm-5', name: 'Khánh Linh', avatar: '🍓', skillRate: 0.58, avgSpeedRatio: 0.58 },
];

function deterministicHash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

function buildBenchmarkAnswerForQuestion(
  profile: BenchmarkProfile,
  quiz: QuizDefinition,
  qIdx: number
): { isCorrect: boolean; selectedIndex: number; points: number; responseMs: number } {
  const q = quiz.questions[qIdx];
  const roll = deterministicHash(`${profile.id}-${quiz.id}-${q.id}`);
  const isCorrect = roll <= profile.skillRate;
  let selectedIndex: number = q.correctIndex;

  if (!isCorrect) {
    const wrongOptions = [0, 1, 2, 3].filter((idx) => idx !== q.correctIndex);
    const pickIdx = Math.floor(
      deterministicHash(`wrong-${profile.id}-${q.id}`) * wrongOptions.length
    );
    selectedIndex = wrongOptions[pickIdx] ?? 0;
  }

  const speedJitter =
    0.85 + deterministicHash(`spd-${profile.id}-${q.id}`) * 0.25;
  const speedRatio = Math.min(0.95, Math.max(0.2, profile.avgSpeedRatio * speedJitter));
  const points = isCorrect ? Math.round(500 + 500 * speedRatio) : 0;
  const responseMs = Math.round((1 - speedRatio) * q.timeLimitSec * 1000);

  return { isCorrect, selectedIndex, points, responseMs };
}

function computeBenchmarkStandingsUpTo(
  quiz: QuizDefinition,
  upToQuestionIdx: number
): RankedPlayer[] {
  return CLASS_BENCHMARKS.map((profile) => {
    let score = 0;
    let streak = 0;
    let bestStreak = 0;
    let correctCount = 0;
    let lastPointsDelta = 0;
    let lastCorrect: boolean | null = null;
    let totalMs = 0;
    let count = 0;

    for (let i = 0; i <= upToQuestionIdx; i += 1) {
      const res = buildBenchmarkAnswerForQuestion(profile, quiz, i);
      totalMs += res.responseMs;
      count += 1;

      if (res.isCorrect) {
        streak += 1;
        if (streak > bestStreak) bestStreak = streak;
        const streakBonus = Math.min(300, Math.max(0, streak - 1) * 75);
        const earned = res.points + streakBonus;
        score += earned;
        correctCount += 1;
        if (i === upToQuestionIdx) {
          lastPointsDelta = earned;
          lastCorrect = true;
        }
      } else {
        streak = 0;
        if (i === upToQuestionIdx) {
          lastPointsDelta = 0;
          lastCorrect = false;
        }
      }
    }

    return {
      id: profile.id,
      name: profile.name,
      avatar: profile.avatar,
      score,
      streak,
      bestStreak,
      correctCount,
      lastPointsDelta,
      lastCorrect,
      rank: 1,
      avgResponseMs: count > 0 ? Math.round(totalMs / count) : 0,
      isCurrentPlayer: false,
      isBenchmark: true,
    };
  });
}

function sortAndRank(players: RankedPlayer[]): RankedPlayer[] {
  const sorted = [...players].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount;
    if (a.avgResponseMs !== b.avgResponseMs) return a.avgResponseMs - b.avgResponseMs;
    return a.name.localeCompare(b.name, 'vi');
  });
  return sorted.map((p, idx) => ({ ...p, rank: idx + 1 }));
}

export function loadSavedLeaderboard(): SavedLeaderboardEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedLeaderboardEntry[]) : [];
  } catch {
    return [];
  }
}

function saveLeaderboardEntry(entry: SavedLeaderboardEntry) {
  if (typeof window === 'undefined') return;
  try {
    const existing = loadSavedLeaderboard();
    const updated = [entry, ...existing].slice(0, 50);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearSavedLeaderboard() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}

interface PlayerAnswerInternal {
  selectedIndex: number | null;
  isCorrect: boolean;
  pointsEarned: number;
  responseMs: number | null;
}

export function useLocalQuizGame() {
  const [gameState, setGameState] = useState<LocalGameState | null>(null);
  const [history, setHistory] = useState<SavedLeaderboardEntry[]>(() =>
    loadSavedLeaderboard()
  );

  const timerRef = useRef<number | null>(null);
  const quizRef = useRef<QuizDefinition | null>(null);
  const playerInfoRef = useRef<{ id: string; name: string; avatar: string }>({
    id: 'me',
    name: 'Học viên',
    avatar: '🎓',
  });
  const answersRef = useRef<Map<number, PlayerAnswerInternal>>(new Map());
  const scoreRef = useRef(0);
  const streakRef = useRef(0);
  const bestStreakRef = useRef(0);
  const correctCountRef = useRef(0);
  const totalResponseMsRef = useRef(0);
  const answeredCountRef = useRef(0);
  const questionStartRef = useRef<number>(0);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearTimer();
  }, [clearTimer]);

  const buildCurrentPlayerSnapshot = useCallback(
    (lastDelta: number, lastCorrect: boolean | null): RankedPlayer => {
      const avgMs =
        answeredCountRef.current > 0
          ? Math.round(totalResponseMsRef.current / answeredCountRef.current)
          : 0;
      return {
        id: playerInfoRef.current.id,
        name: playerInfoRef.current.name,
        avatar: playerInfoRef.current.avatar,
        score: scoreRef.current,
        streak: streakRef.current,
        bestStreak: bestStreakRef.current,
        correctCount: correctCountRef.current,
        lastPointsDelta: lastDelta,
        lastCorrect,
        rank: 1,
        avgResponseMs: avgMs,
        isCurrentPlayer: true,
      };
    },
    []
  );

  const revealQuestionResult = useCallback(
    (qIdx: number) => {
      clearTimer();
      const quiz = quizRef.current;
      if (!quiz) return;
      const q = quiz.questions[qIdx];
      if (!q) return;

      let myAns = answersRef.current.get(qIdx);
      if (!myAns) {
        streakRef.current = 0;
        myAns = {
          selectedIndex: null,
          isCorrect: false,
          pointsEarned: 0,
          responseMs: null,
        };
        answersRef.current.set(qIdx, myAns);
      }

      const optionCounts: [number, number, number, number] = [0, 0, 0, 0];
      let totalAnswered = 0;

      if (myAns.selectedIndex !== null) {
        optionCounts[myAns.selectedIndex] += 1;
        totalAnswered += 1;
      }

      for (const bm of CLASS_BENCHMARKS) {
        const res = buildBenchmarkAnswerForQuestion(bm, quiz, qIdx);
        optionCounts[res.selectedIndex] += 1;
        totalAnswered += 1;
      }

      const me = buildCurrentPlayerSnapshot(myAns.pointsEarned, myAns.isCorrect);
      const benchmarks = computeBenchmarkStandingsUpTo(quiz, qIdx);
      const rankedPlayers = sortAndRank([me, ...benchmarks]);

      setGameState({
        quizId: quiz.id,
        quizTitle: quiz.title,
        difficulty: quiz.difficulty,
        phase: 'QUESTION_RESULT',
        currentQuestionIndex: qIdx,
        totalQuestions: quiz.questions.length,
        countdownEndsAt: null,
        players: rankedPlayers,
        activeQuestion: null,
        questionResult: {
          index: qIdx,
          total: quiz.questions.length,
          question: q.question,
          topic: q.topic,
          options: q.options,
          correctIndex: q.correctIndex,
          explanationVi: q.explanationVi,
          optionCounts,
          totalAnswered,
        },
        finalReport: null,
        myPlayerId: playerInfoRef.current.id,
        mySelectedOption: myAns.selectedIndex,
      });
    },
    [buildCurrentPlayerSnapshot, clearTimer]
  );

  const beginQuestion = useCallback(
    (qIdx: number) => {
      clearTimer();
      const quiz = quizRef.current;
      if (!quiz) return;
      const q = quiz.questions[qIdx];
      if (!q) return;

      const now = Date.now();
      const endsAt = now + q.timeLimitSec * 1000;
      questionStartRef.current = now;

      const me = buildCurrentPlayerSnapshot(0, null);
      const benchmarks =
        qIdx > 0
          ? computeBenchmarkStandingsUpTo(quiz, qIdx - 1)
          : CLASS_BENCHMARKS.map((b) => ({
              id: b.id,
              name: b.name,
              avatar: b.avatar,
              score: 0,
              streak: 0,
              bestStreak: 0,
              correctCount: 0,
              lastPointsDelta: 0,
              lastCorrect: null,
              rank: 1,
              avgResponseMs: 0,
              isCurrentPlayer: false,
              isBenchmark: true,
            }));

      setGameState({
        quizId: quiz.id,
        quizTitle: quiz.title,
        difficulty: quiz.difficulty,
        phase: 'QUESTION',
        currentQuestionIndex: qIdx,
        totalQuestions: quiz.questions.length,
        countdownEndsAt: null,
        players: sortAndRank([me, ...benchmarks]),
        activeQuestion: {
          index: qIdx,
          total: quiz.questions.length,
          id: q.id,
          question: q.question,
          topic: q.topic,
          options: q.options,
          timeLimitSec: q.timeLimitSec,
          startedAt: now,
          endsAt,
        },
        questionResult: null,
        finalReport: null,
        myPlayerId: playerInfoRef.current.id,
        mySelectedOption: null,
      });

      timerRef.current = window.setTimeout(() => {
        revealQuestionResult(qIdx);
      }, q.timeLimitSec * 1000);
    },
    [buildCurrentPlayerSnapshot, clearTimer, revealQuestionResult]
  );

  const startCountdown = useCallback(
    (qIdx: number) => {
      clearTimer();
      const quiz = quizRef.current;
      if (!quiz) return;

      const countdownEndsAt = Date.now() + 2600;
      const me = buildCurrentPlayerSnapshot(0, null);
      const benchmarks =
        qIdx > 0 ? computeBenchmarkStandingsUpTo(quiz, qIdx - 1) : [];

      setGameState({
        quizId: quiz.id,
        quizTitle: quiz.title,
        difficulty: quiz.difficulty,
        phase: 'COUNTDOWN',
        currentQuestionIndex: qIdx,
        totalQuestions: quiz.questions.length,
        countdownEndsAt,
        players: sortAndRank([me, ...benchmarks]),
        activeQuestion: null,
        questionResult: null,
        finalReport: null,
        myPlayerId: playerInfoRef.current.id,
        mySelectedOption: null,
      });

      timerRef.current = window.setTimeout(() => {
        beginQuestion(qIdx);
      }, 2600);
    },
    [beginQuestion, buildCurrentPlayerSnapshot, clearTimer]
  );

  const finishGame = useCallback(() => {
    clearTimer();
    const quiz = quizRef.current;
    if (!quiz) return;

    const lastIdx = quiz.questions.length - 1;
    const me = buildCurrentPlayerSnapshot(0, null);
    const benchmarks = computeBenchmarkStandingsUpTo(quiz, lastIdx);
    const rankings = sortAndRank([me, ...benchmarks]);

    const topicMap = new Map<GrammarTopic, { total: number; correct: number }>();
    const questionBreakdown: QuestionBreakdownItem[] = quiz.questions.map((q, qIdx) => {
      const myAns = answersRef.current.get(qIdx);
      const optionCounts: [number, number, number, number] = [0, 0, 0, 0];
      let totalCorrectInClass = 0;

      if (myAns?.selectedIndex !== null && myAns?.selectedIndex !== undefined) {
        optionCounts[myAns.selectedIndex] += 1;
      }
      if (myAns?.isCorrect) {
        totalCorrectInClass += 1;
      }

      for (const bm of CLASS_BENCHMARKS) {
        const res = buildBenchmarkAnswerForQuestion(bm, quiz, qIdx);
        optionCounts[res.selectedIndex] += 1;
        if (res.isCorrect) totalCorrectInClass += 1;
      }

      const curTopic = topicMap.get(q.topic) || { total: 0, correct: 0 };
      curTopic.total += 1;
      if (myAns?.isCorrect) curTopic.correct += 1;
      topicMap.set(q.topic, curTopic);

      return {
        questionIndex: qIdx,
        question: q.question,
        topic: q.topic,
        options: q.options,
        correctIndex: q.correctIndex,
        explanationVi: q.explanationVi,
        optionCounts,
        classAccuracyPercent: Math.round(
          (totalCorrectInClass / (1 + CLASS_BENCHMARKS.length)) * 100
        ),
        mySelectedIndex: myAns?.selectedIndex ?? null,
        myIsCorrect: Boolean(myAns?.isCorrect),
        myPointsEarned: myAns?.pointsEarned ?? 0,
        myResponseMs: myAns?.responseMs ?? null,
      };
    });

    const myTopicStats: TopicStat[] = Array.from(topicMap.entries()).map(
      ([topic, data]) => ({
        topic,
        totalAttempts: data.total,
        correctAttempts: data.correct,
        accuracyPercent:
          data.total > 0 ? Math.round((data.correct / data.total) * 100) : 0,
      })
    );

    const completedAt = Date.now();
    const report: FinalReportPayload = {
      quizId: quiz.id,
      quizTitle: quiz.title,
      difficulty: quiz.difficulty,
      completedAt,
      totalQuestions: quiz.questions.length,
      rankings,
      myTopicStats,
      questionBreakdown,
    };

    const savedEntry: SavedLeaderboardEntry = {
      id: `${completedAt}-${Math.random().toString(36).slice(2, 7)}`,
      quizId: quiz.id,
      quizTitle: quiz.title,
      difficulty: quiz.difficulty,
      name: playerInfoRef.current.name,
      avatar: playerInfoRef.current.avatar,
      score: me.score,
      correctCount: me.correctCount,
      totalQuestions: quiz.questions.length,
      bestStreak: me.bestStreak,
      avgResponseMs: me.avgResponseMs,
      completedAt,
    };

    saveLeaderboardEntry(savedEntry);
    setHistory(loadSavedLeaderboard());

    setGameState({
      quizId: quiz.id,
      quizTitle: quiz.title,
      difficulty: quiz.difficulty,
      phase: 'FINAL_REPORT',
      currentQuestionIndex: lastIdx,
      totalQuestions: quiz.questions.length,
      countdownEndsAt: null,
      players: rankings,
      activeQuestion: null,
      questionResult: null,
      finalReport: report,
      myPlayerId: playerInfoRef.current.id,
      mySelectedOption: null,
    });
  }, [buildCurrentPlayerSnapshot, clearTimer]);

  const startQuiz = useCallback(
    (quizId: string, playerName: string, avatar: string) => {
      const quiz = QUIZZES.find((q) => q.id === quizId) || QUIZZES[0];
      quizRef.current = quiz;
      playerInfoRef.current = {
        id: 'me',
        name: playerName.trim() || 'Học viên',
        avatar: avatar || '🎓',
      };
      answersRef.current = new Map();
      scoreRef.current = 0;
      streakRef.current = 0;
      bestStreakRef.current = 0;
      correctCountRef.current = 0;
      totalResponseMsRef.current = 0;
      answeredCountRef.current = 0;

      startCountdown(0);
    },
    [startCountdown]
  );

  const submitAnswer = useCallback(
    (questionIndex: number, optionIndex: number) => {
      const quiz = quizRef.current;
      if (!quiz) return;
      const q = quiz.questions[questionIndex];
      if (!q || answersRef.current.has(questionIndex)) return;

      const totalMs = Math.max(1000, q.timeLimitSec * 1000);
      const elapsedMs = Math.max(0, Math.min(totalMs, Date.now() - questionStartRef.current));
      const remainingMs = Math.max(0, totalMs - elapsedMs);

      const isCorrect = optionIndex === q.correctIndex;
      let pointsEarned = 0;

      if (isCorrect) {
        const speedRatio = remainingMs / totalMs;
        const basePoints = Math.round(500 + 500 * speedRatio);
        streakRef.current += 1;
        if (streakRef.current > bestStreakRef.current) {
          bestStreakRef.current = streakRef.current;
        }
        const streakBonus = Math.min(300, Math.max(0, streakRef.current - 1) * 75);
        pointsEarned = basePoints + streakBonus;
        scoreRef.current += pointsEarned;
        correctCountRef.current += 1;
      } else {
        streakRef.current = 0;
      }

      totalResponseMsRef.current += elapsedMs;
      answeredCountRef.current += 1;

      answersRef.current.set(questionIndex, {
        selectedIndex: optionIndex,
        isCorrect,
        pointsEarned,
        responseMs: elapsedMs,
      });

      setGameState((prev) =>
        prev
          ? {
              ...prev,
              mySelectedOption: optionIndex,
            }
          : prev
      );

      clearTimer();
      timerRef.current = window.setTimeout(() => {
        revealQuestionResult(questionIndex);
      }, 320);
    },
    [clearTimer, revealQuestionResult]
  );

  const nextQuestion = useCallback(() => {
    const quiz = quizRef.current;
    if (!quiz || !gameState) return;
    const nextIdx = gameState.currentQuestionIndex + 1;
    if (nextIdx >= quiz.questions.length) {
      finishGame();
    } else {
      startCountdown(nextIdx);
    }
  }, [finishGame, gameState, startCountdown]);

  const exitGame = useCallback(() => {
    clearTimer();
    quizRef.current = null;
    setGameState(null);
  }, [clearTimer]);

  const resetHistory = useCallback(() => {
    clearSavedLeaderboard();
    setHistory([]);
  }, []);

  return {
    gameState,
    history,
    startQuiz,
    submitAnswer,
    nextQuestion,
    exitGame,
    resetHistory,
  };
}
