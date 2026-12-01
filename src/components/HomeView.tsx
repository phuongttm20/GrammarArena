import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Clock,
  Eye,
  Play,
  SlidersHorizontal,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import type {
  HistoricalMatchRecord,
  OpenRoomInfo,
  QuizSummary,
} from '../types/quiz.ts';

const AVATARS = ['🎓', '🦊', '🐼', '🦁', '🥐', '☕', '🍕', '🍓'];

const PRESET_PIN_BY_QUIZ: Record<string, string> = {
  'basic-1': '100001',
  'intermediate-2': '200002',
  'advanced-3': '300003',
};

interface HomeViewProps {
  openRooms: OpenRoomInfo[];
  initialPin: string;
  busy: boolean;
  errorMsg: string | null;
  onJoinRoom: (pin: string, name: string, avatar: string) => void;
  onEnterHostRoom: (pin: string) => void;
  onClearError: () => void;
}

function SafeImage({
  src,
  alt,
  className,
  fallbackTitle,
}: {
  src: string;
  alt: string;
  className: string;
  fallbackTitle: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-indigo-50 via-slate-100 to-emerald-50 p-6 text-center ${className}`}
      >
        <BookOpen className="mb-2 h-10 w-10 text-indigo-600" />
        <span className="font-display text-sm font-semibold text-slate-700">
          {fallbackTitle}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function HomeView({
  openRooms,
  initialPin,
  busy,
  errorMsg,
  onJoinRoom,
  onEnterHostRoom,
  onClearError,
}: HomeViewProps) {
  const [quizzes, setQuizzes] = useState<QuizSummary[]>([]);
  const [matches, setMatches] = useState<HistoricalMatchRecord[]>([]);
  const [loadingQuizzes, setLoadingQuizzes] = useState(true);

  const [pin, setPin] = useState(initialPin || '100001');
  const [playerName, setPlayerName] = useState('');
  const [avatar, setAvatar] = useState(AVATARS[0]);
  const [previewQuiz, setPreviewQuiz] = useState<QuizSummary | null>(null);

  const nameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (initialPin) {
      setPin(initialPin);
    }
  }, [initialPin]);

  useEffect(() => {
    let active = true;
    async function loadData() {
      try {
        const [quizRes, lbRes] = await Promise.all([
          fetch('/api/quizzes'),
          fetch('/api/leaderboard/global'),
        ]);
        if (quizRes.ok && active) {
          const qData = (await quizRes.json()) as { quizzes: QuizSummary[] };
          setQuizzes(qData.quizzes || []);
        }
        if (lbRes.ok && active) {
          const lData = (await lbRes.json()) as { matches: HistoricalMatchRecord[] };
          setMatches(lData.matches || []);
        }
      } catch {
        // Silent fetch retry handled on reload
      } finally {
        if (active) setLoadingQuizzes(false);
      }
    }
    loadData();
    return () => {
      active = false;
    };
  }, []);

  const handleQuickJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onClearError();
    onJoinRoom(pin.trim(), playerName.trim(), avatar);
  };

  const handleSelectRoomForPlay = (roomPin: string) => {
    setPin(roomPin);
    onClearError();
    const el = document.getElementById('quick-play');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    window.setTimeout(() => {
      nameInputRef.current?.focus();
    }, 250);
  };

  const getRoomForQuiz = (quizId: string): OpenRoomInfo | undefined => {
    const presetPin = PRESET_PIN_BY_QUIZ[quizId];
    return openRooms.find((r) => r.quizId === quizId || r.pin === presetPin);
  };

  return (
    <main id="top" className="pb-20">
      {/* Hero + Quick Join Module */}
      <section
        id="quick-play"
        className="border-b border-slate-200/80 bg-white py-12 lg:py-16"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
          {/* Left: Editorial Headline + Quick Join Module */}
          <div className="flex flex-col justify-between gap-8 lg:col-span-6">
            <div className="space-y-4">
              <p className="text-sm font-semibold text-indigo-600">
                3 phòng thi có sẵn · Bảng xếp hạng trực tiếp
              </p>
              <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl text-balance leading-[1.15]">
                Đấu trường ngữ pháp &amp; từ vựng ẩm thực cho cả lớp
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-slate-600">
                Hệ thống đã chuẩn bị sẵn 3 phòng thi từ Cơ bản đến Nâng cao về các thì Hiện tại
                đơn, Hiện tại tiếp diễn, Hiện tại hoàn thành, Quá khứ đơn, Quá khứ tiếp diễn,
                Tương lai đơn, Đại từ sở hữu và Từ vựng ăn uống.
              </p>
            </div>

            {/* Quick Play Module */}
            <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-6 shadow-sm">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Chơi Ngay — Chọn Phòng Có Sẵn
                  </h2>
                  <p className="text-xs text-slate-500">
                    Chọn 1 trong 3 phòng dưới đây, nhập tên và chờ chủ phòng bấm Bắt đầu
                  </p>
                </div>
              </div>

              {/* 3 Preset Rooms Selector */}
              <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {(openRooms.length > 0
                  ? openRooms
                  : [
                      {
                        pin: '100001',
                        levelNumber: 1 as const,
                        quizId: 'basic-1',
                        quizTitle: 'Bài 1: Cơ bản',
                        difficulty: 'Cơ bản' as const,
                        hostName: 'Chủ phòng',
                        phase: 'LOBBY' as const,
                        playerCount: 0,
                        hostConnected: false,
                        createdAt: 0,
                      },
                      {
                        pin: '200002',
                        levelNumber: 2 as const,
                        quizId: 'intermediate-2',
                        quizTitle: 'Bài 2: Trung cấp',
                        difficulty: 'Trung cấp' as const,
                        hostName: 'Chủ phòng',
                        phase: 'LOBBY' as const,
                        playerCount: 0,
                        hostConnected: false,
                        createdAt: 0,
                      },
                      {
                        pin: '300003',
                        levelNumber: 3 as const,
                        quizId: 'advanced-3',
                        quizTitle: 'Bài 3: Nâng cao',
                        difficulty: 'Nâng cao' as const,
                        hostName: 'Chủ phòng',
                        phase: 'LOBBY' as const,
                        playerCount: 0,
                        hostConnected: false,
                        createdAt: 0,
                      },
                    ]
                ).map((room) => {
                  const isSelected = pin === room.pin;
                  const isLobby = room.phase === 'LOBBY';
                  return (
                    <button
                      key={room.pin}
                      type="button"
                      onClick={() => {
                        setPin(room.pin);
                        onClearError();
                      }}
                      className={`cursor-pointer rounded-xl border px-3 py-2.5 text-left transition-all ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-50/80 ring-1 ring-indigo-600'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono-num text-xs font-bold text-indigo-700">
                          {room.pin}
                        </span>
                        <span className="text-[11px] font-medium text-slate-500 tabular-nums">
                          {room.playerCount} người
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs font-bold text-slate-900">
                        Phòng {room.levelNumber} · {room.difficulty}
                      </p>
                      <p
                        className={`mt-0.5 text-[11px] font-medium ${
                          isLobby ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {isLobby ? 'Đang chờ bắt đầu' : 'Đang thi đấu'}
                      </p>
                    </button>
                  );
                })}
              </div>

              <form onSubmit={handleQuickJoinSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                  <div className="sm:col-span-4">
                    <label
                      htmlFor="quick-pin"
                      className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                      Mã phòng
                    </label>
                    <input
                      id="quick-pin"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="100001"
                      value={pin}
                      onChange={(e) => {
                        setPin(e.target.value.replace(/[^0-9]/g, ''));
                        if (errorMsg) onClearError();
                      }}
                      required
                      className="font-mono-num w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base font-bold tracking-widest text-slate-900 placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                    />
                  </div>
                  <div className="sm:col-span-8">
                    <label
                      htmlFor="quick-name"
                      className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                      Tên học viên
                    </label>
                    <input
                      ref={nameInputRef}
                      id="quick-name"
                      type="text"
                      maxLength={22}
                      placeholder="Nhập tên của bạn..."
                      value={playerName}
                      onChange={(e) => {
                        setPlayerName(e.target.value);
                        if (errorMsg) onClearError();
                      }}
                      required
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                    />
                  </div>
                </div>

                {/* Avatar picker + Join/Host actions */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5">
                    <span className="mr-1 text-xs font-medium text-slate-600">
                      Biểu tượng:
                    </span>
                    {AVATARS.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setAvatar(item)}
                        className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border text-lg transition-all ${
                          avatar === item
                            ? 'border-indigo-600 bg-indigo-50 ring-1 ring-indigo-600 scale-105'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                        aria-label={`Chọn biểu tượng ${item}`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={busy || !pin}
                      onClick={() => onEnterHostRoom(pin.trim())}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5" />
                      <span>Chủ phòng điều khiển</span>
                    </button>

                    <button
                      type="submit"
                      disabled={busy || !pin || !playerName.trim()}
                      className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 transition-all whitespace-nowrap shrink-0"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      <span>{busy ? 'Đang vào phòng...' : 'Vào Phòng Chơi Ngay'}</span>
                    </button>
                  </div>
                </div>

                {errorMsg && (
                  <p
                    role="alert"
                    className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700"
                  >
                    {errorMsg}
                  </p>
                )}
              </form>
            </div>
          </div>

          {/* Right: Full-height Hero Illustration */}
          <div className="lg:col-span-6">
            <div className="h-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm">
              <SafeImage
                src="/src/assets/images/hero_quiz_arena_1796117214568.jpg"
                alt="Học viên tham gia đấu trường trắc nghiệm tiếng Anh GrammarArena"
                fallbackTitle="GrammarArena — Trắc nghiệm tiếng Anh trực tiếp"
                className="h-72 w-full object-cover sm:h-96 lg:h-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3 Pre-configured Quiz Rooms Section */}
      <section id="quizzes" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              3 Phòng Thi Có Sẵn Từ Dễ Đến Khó
            </h2>
            <p className="max-w-2xl text-sm text-slate-600">
              Cả 3 phòng đều được cài sẵn bộ đề chuẩn. Học viên chọn phòng để vào ngay, còn chủ
              web vào chế độ điều khiển để bấm Bắt đầu cho mọi người chơi cùng lúc.
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500">
            Tổng cộng 38 câu hỏi · Giải thích ngữ pháp chi tiết bằng tiếng Việt
          </span>
        </div>

        {loadingQuizzes ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[1, 2, 3].map((k) => (
              <div
                key={k}
                className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {quizzes.map((quiz) => {
              const liveRoom = getRoomForQuiz(quiz.id);
              const roomPin = liveRoom?.pin || PRESET_PIN_BY_QUIZ[quiz.id] || '100001';
              const playerCount = liveRoom?.playerCount ?? 0;
              const isLobby = !liveRoom || liveRoom.phase === 'LOBBY';

              return (
                <article
                  key={quiz.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden border-b border-slate-100 bg-slate-100">
                    <SafeImage
                      src={quiz.imageUrl}
                      alt={quiz.title}
                      fallbackTitle={quiz.title}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                        <span className="font-mono-num text-indigo-700">
                          Phòng {quiz.levelNumber} · Mã {roomPin}
                        </span>
                        <span
                          className={`tabular-nums ${
                            isLobby ? 'text-emerald-700' : 'text-amber-700'
                          }`}
                        >
                          {isLobby ? 'Sẵn sàng' : 'Đang thi'} · {playerCount} học viên
                        </span>
                      </div>

                      <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                        <span>{quiz.difficulty}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{quiz.questionCount} câu hỏi</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{quiz.defaultTimeSec} giây/câu</span>
                      </div>

                      <h3 className="font-display text-lg font-bold text-slate-900 leading-snug">
                        {quiz.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {quiz.description}
                      </p>

                      <div className="mt-4 border-t border-slate-100 pt-3">
                        <span className="block text-xs font-semibold text-slate-700">
                          Chuyên đề bao gồm:
                        </span>
                        <p className="mt-1 text-xs leading-relaxed text-slate-500">
                          {quiz.topicsSummary.join(' · ')}
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 space-y-2">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleSelectRoomForPlay(roomPin)}
                          className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors whitespace-nowrap"
                        >
                          <span>Tham gia chơi</span>
                          <ArrowRight className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewQuiz(quiz)}
                          className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                        >
                          <Eye className="h-4 w-4" />
                          <span>Xem đề</span>
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => onEnterHostRoom(roomPin)}
                        disabled={busy}
                        className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 disabled:opacity-50 transition-colors"
                      >
                        <SlidersHorizontal className="h-3.5 w-3.5" />
                        <span>Vào điều khiển phòng {roomPin} (Chủ web bấm Bắt đầu)</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Hall of Fame / Recent Completed Matches */}
      <section
        id="hall-of-fame"
        className="border-y border-slate-200/80 bg-white py-14"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
                Bảng Xếp Hạng Các Lượt Chơi Gần Đây
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Lưu lại thành tích thực tế từ 3 phòng thi sau mỗi lượt hoàn thành.
              </p>
            </div>
          </div>

          {matches.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-10 text-center">
              <Trophy className="mx-auto mb-3 h-9 w-9 text-slate-400" />
              <h3 className="font-display text-base font-semibold text-slate-900">
                Chưa có lượt thi đấu nào hoàn tất
              </h3>
              <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
                Hãy vào một trong 3 phòng có sẵn ở trên, mời học viên tham gia và bấm Bắt đầu để
                xem bảng vàng xuất hiện tại đây.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {matches.slice(0, 4).map((m) => (
                <div
                  key={m.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="mb-4 flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                        <span>{m.difficulty}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num">Phòng {m.pin}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{m.playerCount} học viên</span>
                      </div>
                      <h3 className="font-display mt-1 text-base font-bold text-slate-900">
                        {m.quizTitle}
                      </h3>
                    </div>
                  </div>
                  <div className="space-y-2.5">
                    {m.topPlayers.map((p) => (
                      <div
                        key={`${m.id}-${p.rank}-${p.name}`}
                        className="flex items-center justify-between text-sm"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="font-mono-num w-6 text-xs font-bold text-slate-500">
                            #{p.rank}
                          </span>
                          <span className="text-base">{p.avatar}</span>
                          <span className="truncate font-semibold text-slate-800">
                            {p.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 shrink-0">
                          <span className="text-xs text-slate-500 tabular-nums">
                            {p.correctCount}/{p.totalQuestions} đúng
                          </span>
                          <span className="font-mono-num font-bold text-indigo-700">
                            {p.score.toLocaleString('vi-VN')} đ
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 3-Step Guide */}
      <section id="guide" className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          Quy Trình Chơi Đồng Bộ Theo Thời Gian Thực
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700 font-display font-bold">
              01
            </div>
            <h3 className="font-display text-base font-bold text-slate-900">
              3 phòng thi luôn sẵn sàng
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Phòng 100001 (Cơ bản), Phòng 200002 (Trung cấp) và Phòng 300003 (Nâng cao) đã nạp
              sẵn bộ đề, không cần thao tác tạo phòng thủ công.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700 font-display font-bold">
              02
            </div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Học viên vào nhanh &amp; chủ web bấm Bắt đầu
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Học viên chọn phòng và nhập tên ngay tại trang chủ. Chủ web mở bảng điều khiển phòng
              tương ứng để bấm Bắt đầu cho mọi người thi đấu cùng lúc.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700 font-display font-bold">
              03
            </div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Xếp hạng trực tiếp &amp; Báo cáo chi tiết
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Điểm thưởng tính theo độ chính xác, tốc độ trả lời và chuỗi đúng liên tiếp. Cuối trận
              có báo cáo phân tích từng chuyên đề và tải CSV.
            </p>
          </div>
        </div>
      </section>

      {/* Quiz Question Preview Modal */}
      {previewQuiz && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="preview-quiz-title"
        >
          <div className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-semibold text-indigo-600">
                  Xem trước 3 câu mẫu · Phòng{' '}
                  {PRESET_PIN_BY_QUIZ[previewQuiz.id] || '100001'} · {previewQuiz.difficulty}
                </p>
                <h3
                  id="preview-quiz-title"
                  className="font-display mt-1 text-xl font-bold text-slate-900"
                >
                  {previewQuiz.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewQuiz(null)}
                className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Đóng"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              {previewQuiz.sampleQuestions.map((sq, idx) => (
                <div
                  key={sq.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                >
                  <div className="mb-1.5 flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <span>Câu {idx + 1}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-indigo-700">{sq.topic}</span>
                  </div>
                  <p className="font-display text-base font-semibold text-slate-900">
                    {sq.question}
                  </p>
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {sq.options.map((opt, optIdx) => (
                      <div
                        key={optIdx}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
                      >
                        <span className="mr-2 font-bold text-slate-400">
                          {['A', 'B', 'C', 'D'][optIdx]}.
                        </span>
                        {opt}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
              <div className="flex items-center gap-4 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> {previewQuiz.defaultTimeSec}s / câu
                </span>
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" /> Mã phòng{' '}
                  {PRESET_PIN_BY_QUIZ[previewQuiz.id] || '100001'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  const targetPin = PRESET_PIN_BY_QUIZ[previewQuiz.id] || '100001';
                  setPreviewQuiz(null);
                  handleSelectRoomForPlay(targetPin);
                }}
                className="cursor-pointer rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Chọn Phòng Này Để Chơi
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
