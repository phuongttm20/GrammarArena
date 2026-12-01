import { useState } from 'react';
import { Check, Copy, Lock, Play, Users } from 'lucide-react';
import { QUIZZES } from '../data/quizzes.ts';
import type { PublicRoomState } from '../types/quiz.ts';

interface LobbyViewProps {
  room: PublicRoomState;
  errorMsg: string | null;
  onStartGame: () => void;
  onSwitchQuiz: (quizId: string) => void;
}

export function LobbyView({
  room,
  errorMsg,
  onStartGame,
  onSwitchQuiz,
}: LobbyViewProps) {
  const [copied, setCopied] = useState(false);

  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?pin=${room.pin}`
      : `/?pin=${room.pin}`;

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Room Info & Controls */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold text-indigo-600">
              Phòng thi trực tuyến · Chủ phòng: {room.hostName}
            </p>
            <h1 className="font-display mt-2 text-2xl font-bold text-slate-900 leading-snug">
              {room.quizTitle}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Cấp độ: {room.difficulty} · {room.totalQuestions} câu hỏi
            </p>

            {/* Giant PIN Box */}
            <div className="mt-6 rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 text-center">
              <span className="block text-xs font-semibold text-slate-500">
                Mã PIN tham gia phòng
              </span>
              <div className="font-mono-num mt-1 text-4xl font-bold tracking-[0.2em] text-slate-900 sm:text-5xl">
                {room.pin}
              </div>
              <button
                type="button"
                onClick={handleCopyInvite}
                className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span className="text-emerald-700">Đã sao chép link mời</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Sao chép link mời học viên</span>
                  </>
                )}
              </button>
            </div>

            {room.isHost ? (
              <div className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="lobby-quiz-select"
                    className="mb-1.5 block text-xs font-semibold text-slate-700"
                  >
                    Đổi bộ đề trước khi bắt đầu:
                  </label>
                  <select
                    id="lobby-quiz-select"
                    value={room.quizId}
                    onChange={(e) => onSwitchQuiz(e.target.value)}
                    className="w-full cursor-pointer rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-indigo-600 focus:outline-none"
                  >
                    {QUIZZES.map((q) => (
                      <option key={q.id} value={q.id}>
                        {q.difficulty} — {q.title} ({q.questions.length} câu)
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={onStartGame}
                  disabled={room.players.length === 0}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-base font-bold text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600 transition-all"
                >
                  <Play className="h-5 w-5 fill-current" />
                  <span>
                    {room.players.length === 0
                      ? 'Đang chờ học viên vào phòng...'
                      : `Bắt Đầu Trò Chơi (${room.players.length} học viên)`}
                  </span>
                </button>

                {errorMsg && (
                  <p className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700">
                    {errorMsg}
                  </p>
                )}
              </div>
            ) : (
              <div className="mt-6 rounded-xl border border-indigo-200 bg-indigo-50/70 p-4">
                <div className="flex items-start gap-3">
                  <Lock className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
                  <div>
                    <p className="text-sm font-bold text-indigo-950">
                      Đã vào phòng thành công
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-indigo-800">
                      Hãy giữ màn hình này mở. Trò chơi sẽ đồng loạt bắt đầu ngay khi chủ phòng
                      bấm nút <strong>Bắt Đầu</strong>.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Live Connected Students Grid */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
          <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <Users className="h-5 w-5 text-indigo-600" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                Danh Sách Học Viên Trong Phòng
              </h2>
            </div>
            <span className="font-mono-num text-sm font-bold text-indigo-700">
              {room.players.length} người chơi
            </span>
          </div>

          {room.players.length === 0 ? (
            <div className="flex min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-8 text-center">
              <p className="font-display text-base font-semibold text-slate-700">
                Chưa có học viên nào tham gia
              </p>
              <p className="mt-1.5 max-w-sm text-sm text-slate-500">
                Chia sẻ mã PIN <strong className="font-mono-num text-slate-800">{room.pin}</strong>{' '}
                hoặc bấm sao chép link mời để học viên vào phòng thi ngay trên trang chủ.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {room.players.map((p) => {
                const isMe = p.id === room.myPlayerId;
                return (
                  <div
                    key={p.id}
                    className={`flex items-center gap-3 rounded-xl border px-3.5 py-3 transition-all ${
                      isMe
                        ? 'border-indigo-500 bg-indigo-50/70'
                        : 'border-slate-200 bg-[#F8FAFC]'
                    }`}
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-xl shadow-xs">
                      {p.avatar}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {p.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {isMe ? 'Bạn' : p.connected ? 'Sẵn sàng' : 'Đang kết nối lại'}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
