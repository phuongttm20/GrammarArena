import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { WebSocket, WebSocketServer } from 'ws';
import { QUIZZES } from './src/data/quizzes.ts';
import type {
  ActiveQuestionPayload,
  FinalReportPayload,
  GrammarTopic,
  HistoricalMatchRecord,
  OpenRoomInfo,
  PlayerAnswerRecord,
  PublicPlayer,
  PublicRoomState,
  QuestionBreakdownItem,
  QuestionResultPayload,
  QuizDefinition,
  QuizSummary,
  RoomPhase,
  TopicStat,
} from './src/types/quiz.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

interface ServerPlayer {
  id: string;
  token: string;
  name: string;
  avatar: string;
  score: number;
  streak: number;
  bestStreak: number;
  correctCount: number;
  lastPointsDelta: number;
  lastCorrect: boolean | null;
  connected: boolean;
  answers: Map<number, PlayerAnswerRecord>;
  totalResponseMs: number;
  answeredResponseCount: number;
  ws: WebSocket | null;
}

interface ServerRoom {
  pin: string;
  hostToken: string;
  hostName: string;
  hostWs: WebSocket | null;
  quiz: QuizDefinition;
  phase: RoomPhase;
  currentQuestionIndex: number;
  countdownEndsAt: number | null;
  questionStartedAt: number | null;
  questionEndsAt: number | null;
  players: Map<string, ServerPlayer>;
  questionResult: QuestionResultPayload | null;
  finalReport: FinalReportPayload | null;
  createdAt: number;
  updatedAt: number;
  phaseTimer: NodeJS.Timeout | null;
}

const rooms = new Map<string, ServerRoom>();
const lobbySubscribers = new Set<WebSocket>();
const recentMatches: HistoricalMatchRecord[] = [];

const PRESET_ROOM_PINS: Record<string, string> = {
  'basic-1': '100001',
  'intermediate-2': '200002',
  'advanced-3': '300003',
};

function initPresetRooms() {
  const now = Date.now();
  for (const quiz of QUIZZES) {
    const pin = PRESET_ROOM_PINS[quiz.id] || generatePin();
    rooms.set(pin, {
      pin,
      hostToken: generateToken(),
      hostName: 'Chủ phòng',
      hostWs: null,
      quiz,
      phase: 'LOBBY',
      currentQuestionIndex: 0,
      countdownEndsAt: null,
      questionStartedAt: null,
      questionEndsAt: null,
      players: new Map(),
      questionResult: null,
      finalReport: null,
      createdAt: now,
      updatedAt: now,
      phaseTimer: null,
    });
  }
}

initPresetRooms();

function safeEqualHex(a: unknown, b: string): boolean {
  if (typeof a !== 'string' || a.length !== b.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8'));
  } catch {
    return false;
  }
}

function generatePin(): string {
  for (let i = 0; i < 30; i += 1) {
    const pin = String(crypto.randomInt(100000, 999999));
    if (!rooms.has(pin)) return pin;
  }
  return String(crypto.randomInt(100000, 999999));
}

function generateToken(): string {
  return crypto.randomBytes(24).toString('hex');
}

function sanitizeText(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

function findQuizById(quizId: unknown): QuizDefinition | undefined {
  if (typeof quizId !== 'string') return undefined;
  return QUIZZES.find((q) => q.id === quizId);
}

function getQuizSummaries(): QuizSummary[] {
  return QUIZZES.map((q) => ({
    id: q.id,
    levelNumber: q.levelNumber,
    difficulty: q.difficulty,
    title: q.title,
    subtitle: q.subtitle,
    description: q.description,
    imageUrl: q.imageUrl,
    topicsSummary: q.topicsSummary,
    questionCount: q.questions.length,
    defaultTimeSec: q.defaultTimeSec,
    sampleQuestions: q.questions.slice(0, 3).map((item) => ({
      id: item.id,
      question: item.question,
      topic: item.topic,
      options: item.options,
    })),
  }));
}

function getOpenRoomsList(): OpenRoomInfo[] {
  const list: OpenRoomInfo[] = [];
  for (const room of rooms.values()) {
    list.push({
      pin: room.pin,
      levelNumber: room.quiz.levelNumber,
      quizId: room.quiz.id,
      quizTitle: room.quiz.title,
      difficulty: room.quiz.difficulty,
      hostName: room.hostName,
      phase: room.phase,
      playerCount: room.players.size,
      hostConnected: Boolean(room.hostWs && room.hostWs.readyState === WebSocket.OPEN),
      createdAt: room.createdAt,
    });
  }
  list.sort((a, b) => a.levelNumber - b.levelNumber);
  return list;
}

function sendJson(ws: WebSocket | null, payload: unknown) {
  if (!ws || ws.readyState !== WebSocket.OPEN) return;
  ws.send(JSON.stringify(payload));
}

function broadcastOpenRooms() {
  const openRooms = getOpenRoomsList();
  for (const ws of lobbySubscribers) {
    if (ws.readyState === WebSocket.OPEN) {
      sendJson(ws, { type: 'lobby:open_rooms', openRooms });
    } else {
      lobbySubscribers.delete(ws);
    }
  }
}

function computeRankedPlayers(room: ServerRoom): PublicPlayer[] {
  const sorted = Array.from(room.players.values()).sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount;
    const avgA = a.answeredResponseCount > 0 ? a.totalResponseMs / a.answeredResponseCount : 999999;
    const avgB = b.answeredResponseCount > 0 ? b.totalResponseMs / b.answeredResponseCount : 999999;
    if (avgA !== avgB) return avgA - avgB;
    return a.name.localeCompare(b.name, 'vi');
  });

  return sorted.map((p, idx) => ({
    id: p.id,
    name: p.name,
    avatar: p.avatar,
    score: p.score,
    streak: p.streak,
    bestStreak: p.bestStreak,
    correctCount: p.correctCount,
    answeredCurrent: p.answers.has(room.currentQuestionIndex),
    lastPointsDelta: p.lastPointsDelta,
    lastCorrect: p.lastCorrect,
    connected: p.connected,
    rank: idx + 1,
    avgResponseMs:
      p.answeredResponseCount > 0
        ? Math.round(p.totalResponseMs / p.answeredResponseCount)
        : 0,
  }));
}

function buildFinalReportForViewer(
  room: ServerRoom,
  viewerPlayer: ServerPlayer | null
): FinalReportPayload | null {
  if (!room.finalReport) return null;

  const base = room.finalReport;
  if (!viewerPlayer) {
    return base;
  }

  const topicMap = new Map<GrammarTopic, { total: number; correct: number }>();
  const breakdown: QuestionBreakdownItem[] = base.questionBreakdown.map((item) => {
    const rec = viewerPlayer.answers.get(item.questionIndex);
    const cur = topicMap.get(item.topic) || { total: 0, correct: 0 };
    cur.total += 1;
    if (rec?.isCorrect) cur.correct += 1;
    topicMap.set(item.topic, cur);

    return {
      ...item,
      mySelectedIndex: rec ? rec.selectedIndex : null,
      myIsCorrect: rec ? rec.isCorrect : false,
      myPointsEarned: rec ? rec.pointsEarned : 0,
    };
  });

  const myTopicStats: TopicStat[] = Array.from(topicMap.entries()).map(([topic, data]) => ({
    topic,
    totalAttempts: data.total,
    correctAttempts: data.correct,
    accuracyPercent: data.total > 0 ? Math.round((data.correct / data.total) * 100) : 0,
  }));

  return {
    ...base,
    myTopicStats,
    questionBreakdown: breakdown,
  };
}

function buildPublicRoomState(
  room: ServerRoom,
  viewerRole: 'host' | 'player',
  viewerPlayer: ServerPlayer | null
): PublicRoomState {
  const players = computeRankedPlayers(room);
  const currentQ = room.quiz.questions[room.currentQuestionIndex];
  let activeQuestion: ActiveQuestionPayload | null = null;

  if (
    room.phase === 'QUESTION' &&
    currentQ &&
    room.questionStartedAt !== null &&
    room.questionEndsAt !== null
  ) {
    activeQuestion = {
      index: room.currentQuestionIndex,
      total: room.quiz.questions.length,
      id: currentQ.id,
      question: currentQ.question,
      topic: currentQ.topic,
      options: currentQ.options,
      timeLimitSec: currentQ.timeLimitSec,
      startedAt: room.questionStartedAt,
      endsAt: room.questionEndsAt,
    };
  }

  let answeredCount = 0;
  for (const p of room.players.values()) {
    if (p.answers.has(room.currentQuestionIndex)) answeredCount += 1;
  }

  const myAnswerRecord = viewerPlayer?.answers.get(room.currentQuestionIndex);

  return {
    pin: room.pin,
    quizId: room.quiz.id,
    quizTitle: room.quiz.title,
    difficulty: room.quiz.difficulty,
    hostName: room.hostName,
    phase: room.phase,
    currentQuestionIndex: room.currentQuestionIndex,
    totalQuestions: room.quiz.questions.length,
    countdownEndsAt: room.countdownEndsAt,
    players,
    answeredCount,
    totalPlayers: room.players.size,
    activeQuestion,
    questionResult: room.phase === 'QUESTION_RESULT' ? room.questionResult : null,
    finalReport:
      room.phase === 'FINAL_REPORT' ? buildFinalReportForViewer(room, viewerPlayer) : null,
    myPlayerId: viewerPlayer ? viewerPlayer.id : null,
    mySelectedOption: myAnswerRecord ? myAnswerRecord.selectedIndex : null,
    isHost: viewerRole === 'host',
  };
}

function broadcastRoomState(room: ServerRoom) {
  if (room.hostWs && room.hostWs.readyState === WebSocket.OPEN) {
    sendJson(room.hostWs, {
      type: 'room:state',
      state: buildPublicRoomState(room, 'host', null),
    });
  }
  for (const player of room.players.values()) {
    if (player.ws && player.ws.readyState === WebSocket.OPEN) {
      sendJson(player.ws, {
        type: 'room:state',
        state: buildPublicRoomState(room, 'player', player),
      });
    }
  }
}

function clearRoomTimer(room: ServerRoom) {
  if (room.phaseTimer) {
    clearTimeout(room.phaseTimer);
    room.phaseTimer = null;
  }
}

function startCountdownForQuestion(room: ServerRoom, questionIndex: number) {
  clearRoomTimer(room);
  room.currentQuestionIndex = questionIndex;
  room.phase = 'COUNTDOWN';
  room.countdownEndsAt = Date.now() + 3000;
  room.questionStartedAt = null;
  room.questionEndsAt = null;
  room.questionResult = null;
  room.updatedAt = Date.now();

  for (const p of room.players.values()) {
    p.lastPointsDelta = 0;
    p.lastCorrect = null;
  }

  broadcastRoomState(room);
  broadcastOpenRooms();

  room.phaseTimer = setTimeout(() => {
    beginQuestion(room, questionIndex);
  }, 3000);
}

function beginQuestion(room: ServerRoom, questionIndex: number) {
  clearRoomTimer(room);
  const q = room.quiz.questions[questionIndex];
  if (!q) {
    finishGame(room);
    return;
  }

  const now = Date.now();
  room.phase = 'QUESTION';
  room.currentQuestionIndex = questionIndex;
  room.countdownEndsAt = null;
  room.questionStartedAt = now;
  room.questionEndsAt = now + q.timeLimitSec * 1000;
  room.updatedAt = now;

  broadcastRoomState(room);

  room.phaseTimer = setTimeout(() => {
    revealQuestionResult(room);
  }, q.timeLimitSec * 1000);
}

function revealQuestionResult(room: ServerRoom) {
  if (room.phase !== 'QUESTION') return;
  clearRoomTimer(room);

  const qIdx = room.currentQuestionIndex;
  const q = room.quiz.questions[qIdx];
  if (!q) return;

  const optionCounts: [number, number, number, number] = [0, 0, 0, 0];
  let totalAnswered = 0;

  for (const player of room.players.values()) {
    const rec = player.answers.get(qIdx);
    if (rec && rec.selectedIndex !== null && rec.selectedIndex >= 0 && rec.selectedIndex <= 3) {
      optionCounts[rec.selectedIndex] += 1;
      totalAnswered += 1;
    } else if (!rec) {
      // Unanswered player loses current streak
      player.streak = 0;
      player.lastPointsDelta = 0;
      player.lastCorrect = false;
      player.answers.set(qIdx, {
        questionIndex: qIdx,
        questionId: q.id,
        topic: q.topic,
        selectedIndex: null,
        correctIndex: q.correctIndex,
        isCorrect: false,
        pointsEarned: 0,
        responseMs: null,
      });
    }
  }

  room.phase = 'QUESTION_RESULT';
  room.questionResult = {
    index: qIdx,
    total: room.quiz.questions.length,
    question: q.question,
    topic: q.topic,
    options: q.options,
    correctIndex: q.correctIndex,
    explanationVi: q.explanationVi,
    optionCounts,
    totalAnswered,
  };
  room.updatedAt = Date.now();

  broadcastRoomState(room);
}

function finishGame(room: ServerRoom) {
  clearRoomTimer(room);
  const rankings = computeRankedPlayers(room);
  const totalQuestions = room.quiz.questions.length;

  const topicMap = new Map<GrammarTopic, { total: number; correct: number }>();
  const questionBreakdown: QuestionBreakdownItem[] = room.quiz.questions.map((q, qIdx) => {
    const optionCounts: [number, number, number, number] = [0, 0, 0, 0];
    let correctCount = 0;
    const totalStudents = room.players.size;

    for (const p of room.players.values()) {
      const rec = p.answers.get(qIdx);
      if (rec && rec.selectedIndex !== null && rec.selectedIndex >= 0 && rec.selectedIndex <= 3) {
        optionCounts[rec.selectedIndex] += 1;
      }
      if (rec?.isCorrect) {
        correctCount += 1;
      }
    }

    const topicEntry = topicMap.get(q.topic) || { total: 0, correct: 0 };
    topicEntry.total += totalStudents;
    topicEntry.correct += correctCount;
    topicMap.set(q.topic, topicEntry);

    return {
      questionIndex: qIdx,
      question: q.question,
      topic: q.topic,
      options: q.options,
      correctIndex: q.correctIndex,
      explanationVi: q.explanationVi,
      optionCounts,
      classAccuracyPercent:
        totalStudents > 0 ? Math.round((correctCount / totalStudents) * 100) : 0,
      mySelectedIndex: null,
      myIsCorrect: null,
      myPointsEarned: 0,
    };
  });

  const topicStats: TopicStat[] = Array.from(topicMap.entries()).map(([topic, stats]) => ({
    topic,
    totalAttempts: stats.total,
    correctAttempts: stats.correct,
    accuracyPercent:
      stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0,
  }));

  const completedAt = Date.now();

  room.phase = 'FINAL_REPORT';
  room.finalReport = {
    quizId: room.quiz.id,
    quizTitle: room.quiz.title,
    difficulty: room.quiz.difficulty,
    completedAt,
    totalQuestions,
    rankings,
    topicStats,
    myTopicStats: null,
    questionBreakdown,
  };
  room.updatedAt = completedAt;

  if (rankings.length > 0) {
    recentMatches.unshift({
      id: generateToken().slice(0, 12),
      pin: room.pin,
      quizId: room.quiz.id,
      quizTitle: room.quiz.title,
      difficulty: room.quiz.difficulty,
      completedAt,
      playerCount: rankings.length,
      topPlayers: rankings.slice(0, 5).map((p) => ({
        name: p.name,
        avatar: p.avatar,
        score: p.score,
        correctCount: p.correctCount,
        totalQuestions,
        rank: p.rank,
      })),
    });
    if (recentMatches.length > 20) {
      recentMatches.length = 20;
    }
  }

  broadcastRoomState(room);
}

// Keep preset rooms alive permanently; only clean up non-preset stale rooms if any
setInterval(() => {
  const cutoff = Date.now() - 2 * 60 * 60 * 1000;
  const presetPins = new Set(Object.values(PRESET_ROOM_PINS));
  let removed = false;
  for (const [pin, room] of rooms.entries()) {
    if (!presetPins.has(pin) && room.updatedAt < cutoff) {
      clearRoomTimer(room);
      rooms.delete(pin);
      removed = true;
    }
  }
  if (removed) broadcastOpenRooms();
}, 10 * 60 * 1000);

async function bootstrap() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, activeRooms: rooms.size });
  });

  app.get('/api/quizzes', (_req, res) => {
    res.json({ quizzes: getQuizSummaries() });
  });

  app.get('/api/rooms/open', (_req, res) => {
    res.json({ openRooms: getOpenRoomsList() });
  });

  app.get('/api/leaderboard/global', (_req, res) => {
    res.json({ matches: recentMatches });
  });

  if (IS_PROD) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/') || req.path.startsWith('/ws')) {
        next();
        return;
      }
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found');
      }
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const httpServer = http.createServer(app);
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws) => {
    let attachedPin: string | null = null;
    let attachedRole: 'host' | 'player' | null = null;
    let attachedPlayerId: string | null = null;

    ws.on('message', (raw) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(raw.toString('utf8')) as Record<string, unknown>;
      } catch {
        sendJson(ws, { type: 'error', message: 'Dữ liệu gửi lên không hợp lệ.' });
        return;
      }

      const type = msg.type;
      if (typeof type !== 'string') return;

      if (type === 'lobby:subscribe') {
        lobbySubscribers.add(ws);
        sendJson(ws, { type: 'lobby:open_rooms', openRooms: getOpenRoomsList() });
        return;
      }

      if (type === 'lobby:unsubscribe') {
        lobbySubscribers.delete(ws);
        return;
      }

      if (type === 'host:enter_room') {
        const pin = sanitizeText(msg.pin, 10);
        const room = rooms.get(pin);
        if (!room) {
          sendJson(ws, { type: 'error', message: `Không tìm thấy phòng mã ${pin}.` });
          return;
        }
        if (room.hostWs && room.hostWs.readyState === WebSocket.OPEN && room.hostWs !== ws) {
          sendJson(ws, {
            type: 'error',
            message: 'Phòng này đang có chủ phòng điều khiển trực tiếp.',
          });
          return;
        }

        const hostName = sanitizeText(msg.hostName, 24);
        if (hostName) {
          room.hostName = hostName;
        }
        room.hostToken = generateToken();
        room.hostWs = ws;
        room.updatedAt = Date.now();

        attachedPin = pin;
        attachedRole = 'host';
        attachedPlayerId = null;

        sendJson(ws, {
          type: 'room:created',
          pin,
          hostToken: room.hostToken,
          state: buildPublicRoomState(room, 'host', null),
        });
        broadcastOpenRooms();
        return;
      }

      if (type === 'host:rejoin') {
        const pin = sanitizeText(msg.pin, 10);
        const room = rooms.get(pin);
        if (!room || !safeEqualHex(msg.hostToken, room.hostToken)) {
          sendJson(ws, { type: 'error', message: 'Không thể kết nối lại quyền chủ phòng.' });
          return;
        }
        room.hostWs = ws;
        attachedPin = pin;
        attachedRole = 'host';
        attachedPlayerId = null;
        sendJson(ws, {
          type: 'room:state',
          state: buildPublicRoomState(room, 'host', null),
        });
        return;
      }

      if (type === 'host:switch_quiz') {
        const pin = sanitizeText(msg.pin, 10);
        const room = rooms.get(pin);
        if (!room || !safeEqualHex(msg.hostToken, room.hostToken)) {
          sendJson(ws, { type: 'error', message: 'Bạn không có quyền đổi bài kiểm tra.' });
          return;
        }
        if (room.phase !== 'LOBBY') {
          sendJson(ws, { type: 'error', message: 'Chỉ có thể đổi bài khi phòng đang chờ.' });
          return;
        }
        const nextQuiz = findQuizById(msg.quizId);
        if (!nextQuiz) {
          sendJson(ws, { type: 'error', message: 'Không tìm thấy bộ đề được chọn.' });
          return;
        }
        room.quiz = nextQuiz;
        room.updatedAt = Date.now();
        broadcastRoomState(room);
        broadcastOpenRooms();
        return;
      }

      if (type === 'player:join') {
        const pin = sanitizeText(msg.pin, 10);
        const name = sanitizeText(msg.name, 22);
        const avatar = sanitizeText(msg.avatar, 8) || '🎓';
        const room = rooms.get(pin);

        if (!room) {
          sendJson(ws, {
            type: 'error',
            message: `Không tìm thấy phòng có mã PIN "${pin}". Vui lòng kiểm tra lại.`,
          });
          return;
        }
        if (room.phase !== 'LOBBY') {
          sendJson(ws, {
            type: 'error',
            message: 'Phòng chơi này đã bắt đầu rồi. Hãy chờ lượt chơi tiếp theo hoặc chọn phòng khác.',
          });
          return;
        }
        if (name.length < 2) {
          sendJson(ws, {
            type: 'error',
            message: 'Tên học viên cần có ít nhất 2 ký tự.',
          });
          return;
        }

        // Prevent duplicate nicknames in same room
        const lowerName = name.toLowerCase();
        for (const existing of room.players.values()) {
          if (existing.name.toLowerCase() === lowerName) {
            sendJson(ws, {
              type: 'error',
              message: `Tên "${name}" đã có người dùng trong phòng này. Hãy chọn tên khác nhé!`,
            });
            return;
          }
        }

        const playerId = generateToken().slice(0, 12);
        const playerToken = generateToken();
        const player: ServerPlayer = {
          id: playerId,
          token: playerToken,
          name,
          avatar,
          score: 0,
          streak: 0,
          bestStreak: 0,
          correctCount: 0,
          lastPointsDelta: 0,
          lastCorrect: null,
          connected: true,
          answers: new Map(),
          totalResponseMs: 0,
          answeredResponseCount: 0,
          ws,
        };

        room.players.set(playerId, player);
        room.updatedAt = Date.now();

        attachedPin = pin;
        attachedRole = 'player';
        attachedPlayerId = playerId;

        sendJson(ws, {
          type: 'player:joined',
          pin,
          playerId,
          playerToken,
          state: buildPublicRoomState(room, 'player', player),
        });
        broadcastRoomState(room);
        broadcastOpenRooms();
        return;
      }

      if (type === 'player:rejoin') {
        const pin = sanitizeText(msg.pin, 10);
        const playerId = sanitizeText(msg.playerId, 32);
        const room = rooms.get(pin);
        const player = room?.players.get(playerId);

        if (!room || !player || !safeEqualHex(msg.playerToken, player.token)) {
          sendJson(ws, {
            type: 'error',
            message: 'Phiên chơi đã kết thúc hoặc không hợp lệ.',
          });
          return;
        }

        player.ws = ws;
        player.connected = true;
        attachedPin = pin;
        attachedRole = 'player';
        attachedPlayerId = playerId;

        sendJson(ws, {
          type: 'room:state',
          state: buildPublicRoomState(room, 'player', player),
        });
        broadcastRoomState(room);
        return;
      }

      if (type === 'host:start_game') {
        const pin = sanitizeText(msg.pin, 10);
        const room = rooms.get(pin);
        if (!room || !safeEqualHex(msg.hostToken, room.hostToken)) {
          sendJson(ws, { type: 'error', message: 'Chỉ chủ phòng mới có quyền bắt đầu trò chơi.' });
          return;
        }
        if (room.phase !== 'LOBBY') {
          sendJson(ws, { type: 'error', message: 'Trò chơi đã bắt đầu.' });
          return;
        }
        if (room.players.size === 0) {
          sendJson(ws, {
            type: 'error',
            message: 'Cần ít nhất 1 học viên tham gia phòng trước khi bắt đầu.',
          });
          return;
        }

        startCountdownForQuestion(room, 0);
        return;
      }

      if (type === 'player:submit_answer') {
        const pin = sanitizeText(msg.pin, 10);
        const playerId = sanitizeText(msg.playerId, 32);
        const room = rooms.get(pin);
        const player = room?.players.get(playerId);

        if (!room || !player || !safeEqualHex(msg.playerToken, player.token)) {
          sendJson(ws, { type: 'error', message: 'Không thể xác thực học viên.' });
          return;
        }
        if (room.phase !== 'QUESTION') return;

        const qIdx = Number(msg.questionIndex);
        const optIdx = Number(msg.optionIndex);
        if (
          !Number.isInteger(qIdx) ||
          qIdx !== room.currentQuestionIndex ||
          !Number.isInteger(optIdx) ||
          optIdx < 0 ||
          optIdx > 3
        ) {
          return;
        }

        if (player.answers.has(qIdx)) return;

        const q = room.quiz.questions[qIdx];
        if (!q || room.questionStartedAt === null || room.questionEndsAt === null) return;

        const now = Date.now();
        const totalMs = Math.max(1000, room.questionEndsAt - room.questionStartedAt);
        const elapsedMs = Math.max(0, Math.min(totalMs, now - room.questionStartedAt));
        const remainingMs = Math.max(0, room.questionEndsAt - now);

        const isCorrect = optIdx === q.correctIndex;
        let pointsEarned = 0;

        if (isCorrect) {
          const speedRatio = remainingMs / totalMs;
          const basePoints = Math.round(500 + 500 * speedRatio);
          player.streak += 1;
          if (player.streak > player.bestStreak) {
            player.bestStreak = player.streak;
          }
          const streakBonus = Math.min(300, Math.max(0, player.streak - 1) * 75);
          pointsEarned = basePoints + streakBonus;
          player.score += pointsEarned;
          player.correctCount += 1;
        } else {
          player.streak = 0;
        }

        player.lastPointsDelta = pointsEarned;
        player.lastCorrect = isCorrect;
        player.totalResponseMs += elapsedMs;
        player.answeredResponseCount += 1;

        player.answers.set(qIdx, {
          questionIndex: qIdx,
          questionId: q.id,
          topic: q.topic,
          selectedIndex: optIdx,
          correctIndex: q.correctIndex,
          isCorrect,
          pointsEarned,
          responseMs: elapsedMs,
        });

        room.updatedAt = now;
        broadcastRoomState(room);

        // If every connected player has answered, reveal result after a short 450ms beat
        const connectedPlayers = Array.from(room.players.values()).filter((p) => p.connected);
        const allAnswered =
          connectedPlayers.length > 0 &&
          connectedPlayers.every((p) => p.answers.has(qIdx));

        if (allAnswered) {
          clearRoomTimer(room);
          room.phaseTimer = setTimeout(() => {
            revealQuestionResult(room);
          }, 450);
        }
        return;
      }

      if (type === 'host:end_question_early') {
        const pin = sanitizeText(msg.pin, 10);
        const room = rooms.get(pin);
        if (!room || !safeEqualHex(msg.hostToken, room.hostToken)) {
          sendJson(ws, { type: 'error', message: 'Không có quyền thực hiện thao tác này.' });
          return;
        }
        if (room.phase === 'QUESTION') {
          revealQuestionResult(room);
        }
        return;
      }

      if (type === 'host:next_question') {
        const pin = sanitizeText(msg.pin, 10);
        const room = rooms.get(pin);
        if (!room || !safeEqualHex(msg.hostToken, room.hostToken)) {
          sendJson(ws, { type: 'error', message: 'Chỉ chủ phòng mới có quyền chuyển câu.' });
          return;
        }
        if (room.phase !== 'QUESTION_RESULT') return;

        const nextIdx = room.currentQuestionIndex + 1;
        if (nextIdx >= room.quiz.questions.length) {
          finishGame(room);
        } else {
          startCountdownForQuestion(room, nextIdx);
        }
        return;
      }

      if (type === 'host:restart_lobby') {
        const pin = sanitizeText(msg.pin, 10);
        const room = rooms.get(pin);
        if (!room || !safeEqualHex(msg.hostToken, room.hostToken)) {
          sendJson(ws, { type: 'error', message: 'Chỉ chủ phòng mới có quyền tạo lượt chơi mới.' });
          return;
        }
        clearRoomTimer(room);
        const maybeQuiz = findQuizById(msg.quizId);
        if (maybeQuiz) {
          room.quiz = maybeQuiz;
        }
        room.phase = 'LOBBY';
        room.currentQuestionIndex = 0;
        room.countdownEndsAt = null;
        room.questionStartedAt = null;
        room.questionEndsAt = null;
        room.questionResult = null;
        room.finalReport = null;
        room.updatedAt = Date.now();

        for (const player of room.players.values()) {
          player.score = 0;
          player.streak = 0;
          player.bestStreak = 0;
          player.correctCount = 0;
          player.lastPointsDelta = 0;
          player.lastCorrect = null;
          player.answers.clear();
          player.totalResponseMs = 0;
          player.answeredResponseCount = 0;
        }

        broadcastRoomState(room);
        broadcastOpenRooms();
        return;
      }

      if (type === 'room:leave') {
        if (attachedPin && attachedRole === 'player' && attachedPlayerId) {
          const room = rooms.get(attachedPin);
          if (room) {
            if (room.phase === 'LOBBY') {
              room.players.delete(attachedPlayerId);
            } else {
              const p = room.players.get(attachedPlayerId);
              if (p) {
                p.connected = false;
                p.ws = null;
              }
            }
            broadcastRoomState(room);
            broadcastOpenRooms();
          }
        } else if (attachedPin && attachedRole === 'host') {
          const room = rooms.get(attachedPin);
          if (room && room.hostWs === ws) {
            room.hostWs = null;
            broadcastOpenRooms();
          }
        }
        attachedPin = null;
        attachedRole = null;
        attachedPlayerId = null;
      }
    });

    ws.on('close', () => {
      lobbySubscribers.delete(ws);
      if (attachedPin && attachedRole === 'player' && attachedPlayerId) {
        const room = rooms.get(attachedPin);
        if (room) {
          const player = room.players.get(attachedPlayerId);
          if (player && player.ws === ws) {
            player.connected = false;
            player.ws = null;
            broadcastRoomState(room);
            broadcastOpenRooms();
          }
        }
      } else if (attachedPin && attachedRole === 'host') {
        const room = rooms.get(attachedPin);
        if (room && room.hostWs === ws) {
          room.hostWs = null;
          broadcastOpenRooms();
        }
      }
    });
  });

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`GrammarArena server running at http://localhost:${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start GrammarArena server:', err);
  process.exit(1);
});
