import { useEffect } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Flame,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import { motion } from 'motion/react';
import type { PublicRoomState } from '../types/quiz.ts';
import { soundFX } from '../utils/sound.ts';
import { OPTION_META } from './OptionTile.tsx';

interface QuestionResultViewProps {
  room: PublicRoomState;
  onNextQuestion: () => void;
}

export function QuestionResultView({
  room,
  onNextQuestion,
}: QuestionResultViewProps) {
  const res = room.questionResult;
  const me = room.players.find((p) => p.id === room.myPlayerId) || null;

  useEffect(() => {
    if (!room.isHost && me) {
      if (me.lastCorrect) {
        soundFX.playCorrect();
      } else {
        soundFX.playWrong();
      }
    }
  }, [room.isHost, res?.index, me?.lastCorrect]);

  if (!res) return null;

  const isLastQuestion = res.index + 1 >= res.total;
  const maxOptionCount = Math.max(1, ...res.optionCounts);

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Personal Feedback Banner for Students */}
      {!room.isHost && me && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className={`mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border px-6 py-4 ${
            me.lastCorrect
              ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
              : 'border-rose-200 bg-rose-50 text-rose-950'
          }`}
        >
          <div className="flex items-center gap-3">
            {me.lastCorrect ? (
              <CheckCircle2 className="h-7 w-7 shrink-0 text-emerald-600" />
            ) : (
              <XCircle className="h-7 w-7 shrink-0 text-rose-600" />
            )}
            <div>
              <p className="font-display text-lg font-bold">
                {me.lastCorrect
                  ? `Chính xác! +${me.lastPointsDelta.toLocaleString('vi-VN')} điểm`
                  : 'Chưa chính xác ở câu này'}
              </p>
              <p className="text-xs opacity-80">
                {me.lastCorrect && me.streak >= 2
                  ? `Tuyệt vời! Bạn đang giữ chuỗi ${me.streak} câu đúng liên tiếp.`
                  : 'Hãy xem giải thích ngữ pháp bên dưới để ghi nhớ nhé.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-5 text-sm">
            <div>
              <span className="block text-xs opacity-75">Thứ hạng hiện tại</span>
              <span className="font-mono-num text-lg font-bold">
                Hạng #{me.rank} / {room.players.length}
              </span>
            </div>
            <div>
              <span className="block text-xs opacity-75">Tổng điểm</span>
              <span className="font-mono-num text-lg font-bold">
                {me.score.toLocaleString('vi-VN')} đ
              </span>
            </div>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Correct Answer + Distribution + Grammar Explanation */}
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-indigo-600">
              <span>
                Kết quả câu {res.index + 1}/{res.total}
              </span>
              <span aria-hidden="true">·</span>
              <span>{res.topic}</span>
            </div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              {res.question}
            </h2>

            {/* Answer Distribution Bars */}
            <div className="mt-5 space-y-3">
              {res.options.map((opt, idx) => {
                const count = res.optionCounts[idx];
                const isCorrect = idx === res.correctIndex;
                const pct =
                  res.totalAnswered > 0
                    ? Math.round((count / res.totalAnswered) * 100)
                    : 0;
                const widthPct = Math.round((count / maxOptionCount) * 100);
                const meta = OPTION_META[idx];

                return (
                  <div
                    key={idx}
                    className={`rounded-xl border p-3.5 ${
                      isCorrect
                        ? 'border-emerald-400 bg-emerald-50/60'
                        : 'border-slate-200 bg-slate-50/40'
                    }`}
                  >
                    <div className="mb-1.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded text-xs font-bold text-white ${meta.bg}`}
                        >
                          {meta.shape}
                        </span>
                        <span className="font-semibold text-slate-900 text-sm sm:text-base">
                          {meta.letter}. {opt}
                        </span>
                        {isCorrect && (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 shrink-0">
                            <CheckCircle2 className="h-4 w-4" />
                            Đáp án đúng
                          </span>
                        )}
                      </div>
                      <span className="font-mono-num text-xs font-bold text-slate-700 shrink-0">
                        {count} người ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isCorrect ? 'bg-emerald-600' : meta.bar
                        }`}
                        style={{ width: `${Math.max(count > 0 ? 4 : 0, widthPct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Vietnamese Grammar Explanation */}
            <div className="mt-5 rounded-xl border border-indigo-100 bg-indigo-50/50 p-4">
              <span className="block text-xs font-bold text-indigo-800">
                Giải thích chi tiết ({res.topic}):
              </span>
              <p className="mt-1 text-sm leading-relaxed text-slate-700">
                {res.explanationVi}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Live Leaderboard ("Bảng Xếp Hạng Trực Tiếp") */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-indigo-600" />
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Bảng Xếp Hạng Trực Tiếp
                </h3>
              </div>
              <span className="text-xs font-medium text-slate-500 tabular-nums">
                Top {Math.min(8, room.players.length)} / {room.players.length}
              </span>
            </div>

            <div className="space-y-2.5">
              {room.players.slice(0, 8).map((p) => {
                const isMe = p.id === room.myPlayerId;
                return (
                  <motion.div
                    layout
                    key={p.id}
                    transition={{ duration: 0.25 }}
                    className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 ${
                      isMe
                        ? 'border-indigo-500 bg-indigo-50/70'
                        : p.rank === 1
                          ? 'border-amber-300 bg-amber-50/50'
                          : 'border-slate-200 bg-[#F8FAFC]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`font-mono-num flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                          p.rank === 1
                            ? 'bg-amber-400 text-amber-950'
                            : p.rank === 2
                              ? 'bg-slate-300 text-slate-900'
                              : p.rank === 3
                                ? 'bg-orange-300 text-orange-950'
                                : 'bg-white text-slate-600 border border-slate-200'
                        }`}
                      >
                        {p.rank}
                      </span>
                      <span className="text-lg">{p.avatar}</span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900">
                          {p.name}
                          {isMe ? ' (Bạn)' : ''}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          {p.lastPointsDelta > 0 ? (
                            <span className="font-mono-num font-semibold text-emerald-700">
                              +{p.lastPointsDelta}
                            </span>
                          ) : (
                            <span className="font-mono-num text-slate-400">+0</span>
                          )}
                          {p.streak >= 2 && (
                            <span className="inline-flex items-center gap-0.5 text-amber-600 font-semibold">
                              <Flame className="h-3 w-3 fill-amber-500" />
                              {p.streak}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="font-mono-num block text-sm font-bold text-slate-900">
                        {p.score.toLocaleString('vi-VN')}
                      </span>
                      <span className="text-[11px] text-slate-500 tabular-nums">
                        {p.correctCount} đúng
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {room.isHost ? (
              <button
                type="button"
                onClick={onNextQuestion}
                className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 text-base font-bold text-white shadow-sm hover:bg-indigo-700 transition-colors"
              >
                {isLastQuestion ? (
                  <>
                    <Award className="h-5 w-5" />
                    <span>Xem Kết Quả Chung Cuộc &amp; Báo Cáo</span>
                  </>
                ) : (
                  <>
                    <span>Câu Tiếp Theo ({res.index + 2}/{res.total})</span>
                    <ArrowRight className="h-5 w-5" />
                  </>
                )}
              </button>
            ) : (
              <p className="mt-5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-center text-xs font-medium text-slate-600">
                Đang chờ chủ phòng chuyển sang{' '}
                {isLastQuestion ? 'bảng tổng kết chung cuộc...' : 'câu hỏi tiếp theo...'}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
