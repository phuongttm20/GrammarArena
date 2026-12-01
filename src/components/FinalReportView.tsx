import { useEffect, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  Download,
  Medal,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import { QUIZZES } from '../data/quizzes.ts';
import type { PublicRoomState } from '../types/quiz.ts';
import { soundFX } from '../utils/sound.ts';
import { OPTION_META } from './OptionTile.tsx';

interface FinalReportViewProps {
  room: PublicRoomState;
  onRestartLobby: (quizId?: string) => void;
  onLeaveRoom: () => void;
}

export function FinalReportView({
  room,
  onRestartLobby,
  onLeaveRoom,
}: FinalReportViewProps) {
  const report = room.finalReport;
  const [questionFilter, setQuestionFilter] = useState<'all' | 'review'>('all');
  const [nextQuizId, setNextQuizId] = useState<string>(() => {
    const curIdx = QUIZZES.findIndex((q) => q.id === room.quizId);
    if (curIdx >= 0 && curIdx + 1 < QUIZZES.length) {
      return QUIZZES[curIdx + 1].id;
    }
    return room.quizId;
  });

  useEffect(() => {
    soundFX.playFanfare();
  }, []);

  if (!report) return null;

  const me = report.rankings.find((p) => p.id === room.myPlayerId) || null;
  const top3 = report.rankings.slice(0, 3);
  const podiumOrder = [top3[1], top3[0], top3[2]].filter(Boolean);

  const filteredQuestions = report.questionBreakdown.filter((q) => {
    if (questionFilter === 'all') return true;
    if (!room.isHost && q.myIsCorrect === false) return true;
    return q.classAccuracyPercent < 60;
  });

  const handleDownloadCsv = () => {
    const header = [
      'Hang',
      'Hoc Vien',
      'Tong Diem',
      'So Cau Dung',
      'Tong So Cau',
      'Ti Le (%)',
      'Chuoi Dai Nhat',
      'Thoi Gian TB (giay)',
    ];
    const rows = report.rankings.map((p) => {
      const pct =
        report.totalQuestions > 0
          ? Math.round((p.correctCount / report.totalQuestions) * 100)
          : 0;
      const avgSec = (p.avgResponseMs / 1000).toFixed(2);
      return [
        String(p.rank),
        `"${p.name.replace(/"/g, '""')}"`,
        String(p.score),
        String(p.correctCount),
        String(report.totalQuestions),
        String(pct),
        String(p.bestStreak),
        avgSec,
      ].join(',');
    });
    const csvContent = '\uFEFF' + [header.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bao-cao-${report.quizId}-pin-${room.pin}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header Summary Banner */}
      <div className="flex flex-wrap items-center justify-between gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div>
          <p className="text-xs font-semibold text-indigo-600">
            Báo cáo kết quả chi tiết · {report.difficulty} · Mã phòng {room.pin}
          </p>
          <h1 className="font-display mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            {report.quizTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {report.rankings.length} học viên hoàn thành · {report.totalQuestions} câu hỏi ngữ
            pháp &amp; từ vựng ăn uống
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
          >
            <Download className="h-4 w-4" />
            <span>Tải Báo Cáo CSV</span>
          </button>

          {!room.isHost && (
            <button
              type="button"
              onClick={onLeaveRoom}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition-colors"
            >
              <span>Về Trang Chủ</span>
            </button>
          )}
        </div>
      </div>

      {/* Personal Result Callout for Student */}
      {!room.isHost && me && (
        <div className="grid grid-cols-2 gap-4 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-6 sm:grid-cols-4">
          <div>
            <span className="text-xs font-medium text-indigo-800">Thứ hạng của bạn</span>
            <p className="font-mono-num mt-1 text-2xl font-bold text-indigo-950">
              #{me.rank} / {report.rankings.length}
            </p>
          </div>
          <div>
            <span className="text-xs font-medium text-indigo-800">Tổng điểm</span>
            <p className="font-mono-num mt-1 text-2xl font-bold text-indigo-950">
              {me.score.toLocaleString('vi-VN')}
            </p>
          </div>
          <div>
            <span className="text-xs font-medium text-indigo-800">Độ chính xác</span>
            <p className="font-mono-num mt-1 text-2xl font-bold text-indigo-950">
              {me.correctCount}/{report.totalQuestions} (
              {Math.round((me.correctCount / report.totalQuestions) * 100)}%)
            </p>
          </div>
          <div>
            <span className="text-xs font-medium text-indigo-800">Chuỗi đúng dài nhất</span>
            <p className="font-mono-num mt-1 text-2xl font-bold text-indigo-950">
              {me.bestStreak} câu
            </p>
          </div>
        </div>
      )}

      {/* Top 3 Podium */}
      {podiumOrder.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-500" />
            <h2 className="font-display text-xl font-bold text-slate-900">
              Bục Vinh Danh Top 3 Học Viên Xuất Sắc
            </h2>
          </div>

          <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-3">
            {podiumOrder.map((player) => {
              const isFirst = player.rank === 1;
              const isSecond = player.rank === 2;
              const accuracy = Math.round(
                (player.correctCount / report.totalQuestions) * 100
              );

              return (
                <div
                  key={player.id}
                  className={`flex flex-col items-center rounded-2xl border p-6 text-center ${
                    isFirst
                      ? 'order-first sm:order-none border-amber-300 bg-amber-50/70 sm:py-9'
                      : isSecond
                        ? 'border-slate-300 bg-slate-50 sm:py-7'
                        : 'border-orange-200 bg-orange-50/50 sm:py-6'
                  }`}
                >
                  <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-700">
                    <Medal
                      className={`h-4 w-4 ${
                        isFirst
                          ? 'text-amber-500'
                          : isSecond
                            ? 'text-slate-500'
                            : 'text-orange-600'
                      }`}
                    />
                    <span>Hạng #{player.rank}</span>
                  </div>
                  <div className="mb-2 text-4xl">{player.avatar}</div>
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    {player.name}
                  </h3>
                  <p className="font-mono-num mt-1 text-2xl font-bold text-indigo-700">
                    {player.score.toLocaleString('vi-VN')} đ
                  </p>
                  <p className="mt-1 text-xs text-slate-600 tabular-nums">
                    {player.correctCount}/{report.totalQuestions} đúng ({accuracy}%)
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Host Next Round Controls */}
      {room.isHost && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-indigo-200 bg-white p-6 shadow-sm">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900">
              Tổ chức lượt chơi tiếp theo cho cả phòng
            </h3>
            <p className="text-sm text-slate-600">
              Giữ nguyên học viên đang kết nối và chuyển sang cấp độ khó hơn hoặc chơi lại bài này.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={nextQuizId}
              onChange={(e) => setNextQuizId(e.target.value)}
              aria-label="Chọn bài kiểm tra tiếp theo"
              className="cursor-pointer rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900"
            >
              {QUIZZES.map((q) => (
                <option key={q.id} value={q.id}>
                  {q.difficulty} — {q.title}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => onRestartLobby(nextQuizId)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Mở Phòng Chơi Lượt Mới</span>
            </button>
          </div>
        </div>
      )}

      {/* Full Student Ranking Table + Topic Breakdown */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Complete Student Ranking Table */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
          <h2 className="font-display mb-4 text-xl font-bold text-slate-900">
            Bảng Thứ Hạng Chi Tiết Từng Học Viên
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="py-3 pr-3">Hạng</th>
                  <th className="py-3 pr-3">Học viên</th>
                  <th className="py-3 px-3 text-right">Điểm</th>
                  <th className="py-3 px-3 text-right">Đúng</th>
                  <th className="py-3 px-3 text-right">Chuỗi</th>
                  <th className="py-3 pl-3 text-right">TB/câu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {report.rankings.map((p) => {
                  const isMe = p.id === room.myPlayerId;
                  const pct = Math.round(
                    (p.correctCount / report.totalQuestions) * 100
                  );
                  return (
                    <tr
                      key={p.id}
                      className={isMe ? 'bg-indigo-50/60 font-semibold' : ''}
                    >
                      <td className="font-mono-num py-3 pr-3 font-bold text-slate-700">
                        #{p.rank}
                      </td>
                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-2">
                          <span>{p.avatar}</span>
                          <span className="text-slate-900">
                            {p.name}
                            {isMe ? ' (Bạn)' : ''}
                          </span>
                        </div>
                      </td>
                      <td className="font-mono-num py-3 px-3 text-right font-bold text-indigo-700">
                        {p.score.toLocaleString('vi-VN')}
                      </td>
                      <td className="font-mono-num py-3 px-3 text-right text-slate-700">
                        {p.correctCount}/{report.totalQuestions} ({pct}%)
                      </td>
                      <td className="font-mono-num py-3 px-3 text-right text-slate-600">
                        {p.bestStreak}
                      </td>
                      <td className="font-mono-num py-3 pl-3 text-right text-slate-600">
                        {(p.avgResponseMs / 1000).toFixed(1)}s
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Grammar & Food/Drink Topic Mastery */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
          <div className="mb-4 flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-indigo-600" />
            <h2 className="font-display text-xl font-bold text-slate-900">
              Phân Tích Theo Chuyên Đề
            </h2>
          </div>
          <p className="mb-5 text-xs text-slate-500">
            Tỉ lệ trả lời đúng theo từng thì ngữ pháp, đại từ sở hữu và từ vựng ăn uống.
          </p>

          <div className="space-y-4">
            {report.topicStats.map((t) => {
              const mine = report.myTopicStats?.find((m) => m.topic === t.topic);
              return (
                <div key={t.topic} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-800">{t.topic}</span>
                    <span className="font-mono-num text-slate-600">
                      Cả lớp: {t.accuracyPercent}%
                      {mine ? ` · Bạn: ${mine.accuracyPercent}%` : ''}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${
                        t.accuracyPercent >= 75
                          ? 'bg-emerald-600'
                          : t.accuracyPercent >= 50
                            ? 'bg-amber-500'
                            : 'bg-rose-600'
                      }`}
                      style={{ width: `${t.accuracyPercent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Detailed Question-by-Question Review */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Chi Tiết Từng Câu Hỏi &amp; Giải Thích Ngữ Pháp
            </h2>
            <p className="text-sm text-slate-500">
              Xem lại đáp án đúng, tỉ lệ làm đúng của cả lớp và lý do ngữ pháp chi tiết.
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setQuestionFilter('all')}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                questionFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tất cả ({report.questionBreakdown.length})
            </button>
            <button
              type="button"
              onClick={() => setQuestionFilter('review')}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                questionFilter === 'review'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Cần ôn lại
            </button>
          </div>
        </div>

        {filteredQuestions.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            Xuất sắc! Không có câu nào cần ôn lại trong bộ lọc này.
          </p>
        ) : (
          <div className="space-y-4">
            {filteredQuestions.map((item) => {
              const correctLetter = OPTION_META[item.correctIndex].letter;
              const myLetter =
                item.mySelectedIndex !== null && item.mySelectedIndex !== undefined
                  ? OPTION_META[item.mySelectedIndex].letter
                  : null;

              return (
                <div
                  key={item.questionIndex}
                  className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5"
                >
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                    <div className="flex items-center gap-2 text-indigo-700">
                      <span>Câu {item.questionIndex + 1}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.topic}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono-num text-slate-600">
                        Lớp đúng: {item.classAccuracyPercent}%
                      </span>
                      {!room.isHost && item.myIsCorrect !== null && (
                        <span
                          className={`inline-flex items-center gap-1 ${
                            item.myIsCorrect ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          {item.myIsCorrect ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Bạn làm đúng (+{item.myPointsEarned} đ)</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="h-3.5 w-3.5" />
                              <span>
                                {myLetter
                                  ? `Bạn chọn ${myLetter}`
                                  : 'Bạn chưa kịp chọn'}
                              </span>
                            </>
                          )}
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="font-display text-base font-bold text-slate-900">
                    {item.question}
                  </p>

                  <p className="mt-2 text-sm font-semibold text-emerald-700">
                    Đáp án đúng: {correctLetter}. {item.options[item.correctIndex]}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {item.explanationVi}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
