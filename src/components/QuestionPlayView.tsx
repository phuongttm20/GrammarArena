import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Clock, Flame, SkipForward, Users } from 'lucide-react';
import type { PublicRoomState } from '../types/quiz.ts';
import { soundFX } from '../utils/sound.ts';
import { OptionButton } from './OptionTile.tsx';

interface QuestionPlayViewProps {
  room: PublicRoomState;
  onSubmitAnswer: (questionIndex: number, optionIndex: number) => void;
  onEndQuestionEarly: () => void;
}

export function QuestionPlayView({
  room,
  onSubmitAnswer,
  onEndQuestionEarly,
}: QuestionPlayViewProps) {
  const q = room.activeQuestion;
  const [remainingMs, setRemainingMs] = useState<number>(
    q ? Math.max(0, q.endsAt - Date.now()) : 0
  );
  const lastSecondTickRef = useRef<number | null>(null);

  const me = room.players.find((p) => p.id === room.myPlayerId) || null;
  const hasAnswered = room.mySelectedOption !== null;

  useEffect(() => {
    if (!q) return;
    lastSecondTickRef.current = null;

    const tick = () => {
      const left = Math.max(0, q.endsAt - Date.now());
      setRemainingMs(left);

      const sec = Math.ceil(left / 1000);
      if (sec <= 5 && sec >= 1 && lastSecondTickRef.current !== sec) {
        lastSecondTickRef.current = sec;
        soundFX.playTick(sec <= 3);
      }
    };

    tick();
    const interval = window.setInterval(tick, 100);
    return () => window.clearInterval(interval);
  }, [q]);

  // Keyboard shortcuts 1-4 / A-D for players
  useEffect(() => {
    if (!q || room.isHost || hasAnswered) return;

    const handleKey = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      let idx: number | null = null;
      if (key === '1' || key === 'a') idx = 0;
      if (key === '2' || key === 'b') idx = 1;
      if (key === '3' || key === 'c') idx = 2;
      if (key === '4' || key === 'd') idx = 3;
      if (idx !== null) {
        soundFX.playSelect();
        onSubmitAnswer(q.index, idx);
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [q, room.isHost, hasAnswered, onSubmitAnswer]);

  if (!q) return null;

  const totalMs = Math.max(1000, q.timeLimitSec * 1000);
  const progressPct = Math.max(0, Math.min(100, (remainingMs / totalMs) * 100));
  const secondsDisplay = Math.ceil(remainingMs / 1000);
  const isUrgent = secondsDisplay <= 5;

  const handleChoose = (optIdx: 0 | 1 | 2 | 3) => {
    if (room.isHost || hasAnswered || remainingMs <= 0) return;
    soundFX.playSelect();
    onSubmitAnswer(q.index, optIdx);
  };

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Compact Game HUD */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-sm">
        <div className="flex flex-wrap items-center gap-3 text-sm font-semibold text-slate-700">
          <span className="font-mono-num text-slate-900">
            Câu {q.index + 1}/{q.total}
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="text-indigo-700">{q.topic}</span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="text-slate-500">{room.difficulty}</span>
        </div>

        <div className="flex items-center gap-5">
          {!room.isHost && me && (
            <div className="flex items-center gap-4 text-sm">
              {me.streak >= 2 && (
                <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                  <Flame className="h-4 w-4 fill-amber-500" />
                  <span className="tabular-nums">Chuỗi {me.streak}</span>
                </span>
              )}
              <span className="font-mono-num font-bold text-slate-900">
                {me.score.toLocaleString('vi-VN')} đ
              </span>
            </div>
          )}

          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            <Users className="h-4 w-4 text-slate-400" />
            <span className="font-mono-num">
              {room.answeredCount}/{room.totalPlayers} đã trả lời
            </span>
          </div>

          <div
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono-num text-base font-bold ${
              isUrgent
                ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-300'
                : 'bg-slate-100 text-slate-900'
            }`}
          >
            <Clock className="h-4 w-4" />
            <span>{secondsDisplay}s</span>
          </div>
        </div>
      </div>

      {/* Smooth time progress bar */}
      <div className="mb-6 h-2 w-full overflow-hidden rounded-full bg-slate-200">
        <div
          className={`h-full transition-all duration-100 ease-linear ${
            isUrgent ? 'bg-rose-600' : 'bg-indigo-600'
          }`}
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Question Card */}
      <div className="mb-6 rounded-2xl border border-slate-200 bg-white px-6 py-8 text-center shadow-sm sm:px-10 sm:py-10">
        <p className="mb-2 text-xs font-semibold text-slate-500">
          Chọn đáp án đúng nhất để hoàn thành câu tiếng Anh sau:
        </p>
        <h2 className="font-display text-2xl font-bold leading-snug text-slate-900 sm:text-3xl text-balance">
          {q.question}
        </h2>
      </div>

      {/* 4 Kahoot-style Interactive Answer Tiles */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {q.options.map((opt, idx) => {
          const optIndex = idx as 0 | 1 | 2 | 3;
          const isSelected = room.mySelectedOption === optIndex;
          return (
            <OptionButton
              key={optIndex}
              index={optIndex}
              label={opt}
              selected={isSelected}
              disabled={room.isHost || hasAnswered || remainingMs <= 0}
              onClick={() => handleChoose(optIndex)}
              rightSlot={
                isSelected ? (
                  <CheckCircle2 className="h-6 w-6 text-white" />
                ) : undefined
              }
            />
          );
        })}
      </div>

      {/* Footer status / Host early end control */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        {room.isHost ? (
          <>
            <p className="text-sm text-slate-600">
              Bạn đang ở chế độ <strong>Chủ phòng</strong>. Câu hỏi tự động kết thúc khi hết giờ
              hoặc khi tất cả học viên đã chọn đáp án.
            </p>
            <button
              type="button"
              onClick={onEndQuestionEarly}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              <SkipForward className="h-4 w-4" />
              <span>Kết thúc câu hỏi ngay</span>
            </button>
          </>
        ) : hasAnswered ? (
          <div className="mx-auto flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-5 py-3 text-sm font-semibold text-indigo-800">
            <CheckCircle2 className="h-5 w-5 text-indigo-600" />
            <span>
              Đã khóa đáp án {['A', 'B', 'C', 'D'][room.mySelectedOption ?? 0]} — Đang chờ hết giờ
              hoặc các học viên khác hoàn thành...
            </span>
          </div>
        ) : (
          <p className="mx-auto text-xs text-slate-500">
            Mẹo nhanh: Bạn có thể nhấn phím A, B, C, D hoặc 1, 2, 3, 4 để chọn đáp án tức thì.
          </p>
        )}
      </div>
    </section>
  );
}
