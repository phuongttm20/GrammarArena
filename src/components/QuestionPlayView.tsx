import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Clock, Flame, XCircle } from 'lucide-react';
import type { LocalGameState } from '../types/quiz.ts';
import { soundFX } from '../utils/sound.ts';
import { OPTION_META, OptionButton } from './OptionTile.tsx';

interface QuestionPlayViewProps {
  game: LocalGameState;
  onSubmitAnswer: (questionIndex: number, optionIndex: number) => void;
}

export function QuestionPlayView({
  game,
  onSubmitAnswer,
}: QuestionPlayViewProps) {
  const q = game.activeQuestion;
  const feedback = game.questionFeedback;
  const [remainingMs, setRemainingMs] = useState<number>(
    q ? Math.max(0, q.endsAt - Date.now()) : 0
  );
  const lastSecondTickRef = useRef<number | null>(null);

  const me = game.players.find((p) => p.id === game.myPlayerId) || null;
  const hasAnswered = game.mySelectedOption !== null || feedback !== null;

  useEffect(() => {
    if (!q || feedback) return;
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
  }, [q, feedback]);

  useEffect(() => {
    if (!q || hasAnswered) return;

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
  }, [q, hasAnswered, onSubmitAnswer]);

  if (!q) return null;

  const totalMs = Math.max(1000, q.timeLimitSec * 1000);
  const progressPct = Math.max(0, Math.min(100, (remainingMs / totalMs) * 100));
  const secondsDisplay = Math.ceil(remainingMs / 1000);
  const isUrgent = secondsDisplay <= 5;
  const isLast = q.index + 1 >= q.total;

  const handleChoose = (optIdx: 0 | 1 | 2 | 3) => {
    if (hasAnswered || remainingMs <= 0) return;
    soundFX.playSelect();
    onSubmitAnswer(q.index, optIdx);
  };

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Minimal HUD: Only Question Number + Score + Timer (no grammar/tense hints) */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-sm">
        <div className="font-mono-num text-base font-bold text-slate-900">
          Câu {q.index + 1}/{q.total}
        </div>

        <div className="flex items-center gap-5">
          {me && (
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
          Câu số {q.index + 1}
        </p>
        <h2 className="font-display text-2xl font-bold leading-snug text-slate-900 sm:text-3xl text-balance">
          {q.question}
        </h2>
      </div>

      {/* 4 Kahoot-style Interactive Answer Tiles */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {q.options.map((opt, idx) => {
          const optIndex = idx as 0 | 1 | 2 | 3;
          const isSelected = game.mySelectedOption === optIndex;

          let feedbackState: 'correct' | 'wrong' | 'dimmed' | undefined;
          let rightSlot = isSelected ? (
            <CheckCircle2 className="h-6 w-6 text-white" />
          ) : undefined;

          if (feedback) {
            if (optIndex === feedback.correctIndex) {
              feedbackState = 'correct';
              rightSlot = <CheckCircle2 className="h-6 w-6 text-white" />;
            } else if (optIndex === feedback.selectedIndex && !feedback.isCorrect) {
              feedbackState = 'wrong';
              rightSlot = <XCircle className="h-6 w-6 text-white" />;
            } else {
              feedbackState = 'dimmed';
              rightSlot = undefined;
            }
          }

          return (
            <OptionButton
              key={optIndex}
              index={optIndex}
              label={opt}
              selected={isSelected}
              disabled={hasAnswered || remainingMs <= 0}
              feedbackState={feedbackState}
              onClick={() => handleChoose(optIndex)}
              rightSlot={rightSlot}
            />
          );
        })}
      </div>

      <div className="mt-6 text-center">
        {feedback ? (
          <div
            className={`inline-flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold ${
              feedback.isCorrect
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-rose-200 bg-rose-50 text-rose-800'
            }`}
          >
            {feedback.isCorrect ? (
              <>
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                <span>
                  Chính xác! +{feedback.pointsEarned.toLocaleString('vi-VN')} đ ·{' '}
                  {isLast ? 'Đang tổng kết bảng xếp hạng...' : 'Chuyển câu tiếp theo...'}
                </span>
              </>
            ) : (
              <>
                <XCircle className="h-5 w-5 text-rose-600" />
                <span>
                  {feedback.selectedIndex === null ? 'Hết giờ' : 'Chưa chính xác'} — Đáp án
                  đúng: {OPTION_META[feedback.correctIndex].letter} ·{' '}
                  {isLast ? 'Đang tổng kết bảng xếp hạng...' : 'Chuyển câu tiếp theo...'}
                </span>
              </>
            )}
          </div>
        ) : (
          <p className="text-xs text-slate-500">
            Mẹo nhanh: Nhấn phím A, B, C, D hoặc 1, 2, 3, 4 để chọn đáp án tức thì.
          </p>
        )}
      </div>
    </section>
  );
}
