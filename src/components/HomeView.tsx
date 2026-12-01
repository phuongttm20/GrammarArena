import { useState } from 'react';
import {
  BookOpen,
  Clock,
  Eye,
  Play,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import { QUIZZES } from '../data/quizzes.ts';
import type { QuizDefinition, SavedLeaderboardEntry } from '../types/quiz.ts';

const AVATARS = ['🎓', '🦊', '🐼', '🦁', '🥐', '☕', '🍕', '🍓'];

interface HomeViewProps {
  history: SavedLeaderboardEntry[];
  onStartQuiz: (quizId: string, playerName: string, avatar: string) => void;
  onResetHistory: () => void;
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
  history,
  onStartQuiz,
  onResetHistory,
}: HomeViewProps) {
  const [selectedQuizId, setSelectedQuizId] = useState<string>(QUIZZES[0].id);
  const [playerName, setPlayerName] = useState('');
  const [avatar, setAvatar] = useState(AVATARS[0]);
  const [previewQuiz, setPreviewQuiz] = useState<QuizDefinition | null>(null);
  const [historyFilter, setHistoryFilter] = useState<string>('all');

  const handleQuickPlaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onStartQuiz(selectedQuizId, playerName.trim() || 'Học viên', avatar);
  };

  const filteredHistory = [...history]
    .filter((item) => historyFilter === 'all' || item.quizId === historyFilter)
    .sort((a, b) => b.score - a.score);

  return (
    <main id="top" className="pb-20">
      {/* Hero + Instant Play Module */}
      <section
        id="quick-play"
        className="border-b border-slate-200/80 bg-white py-12 lg:py-16"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
          {/* Left: Editorial Headline + Instant Play Module */}
          <div className="flex flex-col justify-between gap-8 lg:col-span-6">
            <div className="space-y-4">
              <p className="text-sm font-semibold text-indigo-600">
                Trắc nghiệm tiếng Anh phong cách Kahoot · Bấm là chơi ngay
              </p>
              <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl text-balance leading-[1.15]">
                Đấu trường ngữ pháp &amp; từ vựng ẩm thực
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-slate-600">
                Luyện tập trực tiếp 3 cấp độ từ Cơ bản đến Nâng cao với các thì Hiện tại đơn,
                Hiện tại tiếp diễn, Hiện tại hoàn thành, Quá khứ đơn, Quá khứ tiếp diễn, Tương
                lai đơn, Đại từ sở hữu và Từ vựng ăn uống.
              </p>
            </div>

            {/* Quick Play Module */}
            <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-6 shadow-sm">
              <div className="mb-4">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Chơi Ngay Lập Tức
                </h2>
                <p className="text-xs text-slate-500">
                  Chọn cấp độ bài kiểm tra, nhập tên và bấm bắt đầu thi đấu ngay
                </p>
              </div>

              {/* 3 Level Picker */}
              <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {QUIZZES.map((quiz) => {
                  const isSelected = selectedQuizId === quiz.id;
                  return (
                    <button
                      key={quiz.id}
                      type="button"
                      onClick={() => setSelectedQuizId(quiz.id)}
                      className={`cursor-pointer rounded-xl border px-3 py-2.5 text-left transition-all ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-50/80 ring-1 ring-indigo-600'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold text-indigo-700">
                          Bài {quiz.levelNumber}
                        </span>
                        <span className="text-[11px] font-medium text-slate-500 tabular-nums">
                          {quiz.questions.length} câu
                        </span>
                      </div>
                      <p className="mt-0.5 text-sm font-bold text-slate-900">
                        {quiz.difficulty}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                        {quiz.defaultTimeSec} giây/câu
                      </p>
                    </button>
                  );
                })}
              </div>

              <form onSubmit={handleQuickPlaySubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="quick-name"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Tên học viên (không bắt buộc)
                  </label>
                  <input
                    id="quick-name"
                    type="text"
                    maxLength={22}
                    placeholder="VD: Minh Tú (hoặc để trống để chơi ngay)"
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                  />
                </div>

                {/* Avatar picker + Play Now CTA */}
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

                  <button
                    type="submit"
                    className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-indigo-700 active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    <span>Chơi Ngay</span>
                  </button>
                </div>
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

      {/* 3 Progressive Quizzes Section */}
      <section id="quizzes" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              3 Bài Kiểm Tra Từ Dễ Đến Khó
            </h2>
            <p className="max-w-2xl text-sm text-slate-600">
              Bấm <strong>Chơi Ngay</strong> ở bất kỳ cấp độ nào để bắt đầu thi đấu, xem bảng xếp
              hạng trực tiếp sau mỗi câu và nhận báo cáo phân tích chi tiết cuối lượt.
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500">
            Tổng cộng 38 câu hỏi · Giải thích ngữ pháp chi tiết bằng tiếng Việt
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {QUIZZES.map((quiz) => (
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
                  <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-semibold text-indigo-600">
                    <span>Cấp độ {quiz.levelNumber}</span>
                    <span aria-hidden="true">·</span>
                    <span>{quiz.difficulty}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{quiz.questions.length} câu hỏi</span>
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

                <div className="mt-6 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      onStartQuiz(quiz.id, playerName.trim() || 'Học viên', avatar)
                    }
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors whitespace-nowrap"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    <span>Chơi Ngay</span>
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
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Hall of Fame / Saved Leaderboard */}
      <section
        id="hall-of-fame"
        className="border-y border-slate-200/80 bg-white py-14"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
                Bảng Xếp Hạng Thành Tích
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Ghi nhận điểm số, tỉ lệ chính xác và thứ hạng của từng học viên sau mỗi lượt chơi.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setHistoryFilter('all')}
                  className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    historyFilter === 'all'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Tất cả
                </button>
                {QUIZZES.map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setHistoryFilter(q.id)}
                    className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                      historyFilter === q.id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {q.difficulty}
                  </button>
                ))}
              </div>

              {history.length > 0 && (
                <button
                  type="button"
                  onClick={onResetHistory}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Xóa lịch sử</span>
                </button>
              )}
            </div>
          </div>

          {filteredHistory.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-10 text-center">
              <Trophy className="mx-auto mb-3 h-9 w-9 text-slate-400" />
              <h3 className="font-display text-base font-semibold text-slate-900">
                Chưa có lượt chơi nào được lưu
              </h3>
              <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
                Hãy bấm <strong>Chơi Ngay</strong> ở trên để hoàn thành bài thi đầu tiên và lưu
                thành tích vào bảng xếp hạng.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
                    <th className="py-3.5 pl-5 pr-3">Hạng</th>
                    <th className="py-3.5 px-3">Học viên</th>
                    <th className="py-3.5 px-3">Bài kiểm tra</th>
                    <th className="py-3.5 px-3 text-right">Điểm</th>
                    <th className="py-3.5 px-3 text-right">Đúng</th>
                    <th className="py-3.5 pl-3 pr-5 text-right">Chuỗi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredHistory.slice(0, 10).map((entry, idx) => {
                    const pct = Math.round(
                      (entry.correctCount / entry.totalQuestions) * 100
                    );
                    return (
                      <tr key={entry.id} className="hover:bg-slate-50/60">
                        <td className="font-mono-num py-3.5 pl-5 pr-3 font-bold text-slate-700">
                          #{idx + 1}
                        </td>
                        <td className="py-3.5 px-3">
                          <div className="flex items-center gap-2.5">
                            <span className="text-lg">{entry.avatar}</span>
                            <span className="font-semibold text-slate-900">
                              {entry.name}
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-3 text-slate-600">
                          <span className="font-medium text-slate-800">
                            {entry.difficulty}
                          </span>
                          <span className="mx-1.5 text-slate-300">·</span>
                          <span className="text-xs">{entry.quizTitle}</span>
                        </td>
                        <td className="font-mono-num py-3.5 px-3 text-right font-bold text-indigo-700">
                          {entry.score.toLocaleString('vi-VN')} đ
                        </td>
                        <td className="font-mono-num py-3.5 px-3 text-right text-slate-700">
                          {entry.correctCount}/{entry.totalQuestions} ({pct}%)
                        </td>
                        <td className="font-mono-num py-3.5 pl-3 pr-5 text-right text-slate-600">
                          {entry.bestStreak}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* 3-Step Guide */}
      <section id="guide" className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          Cách Chơi Nhanh Trong 3 Bước
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700 font-display font-bold">
              01
            </div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Chọn cấp độ &amp; bấm Chơi Ngay
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Chọn 1 trong 3 cấp độ (Cơ bản, Trung cấp, Nâng cao), nhập tên học viên và bấm Chơi
              Ngay — vào thi đấu lập tức không cần chờ đợi.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700 font-display font-bold">
              02
            </div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Trả lời nhanh nhận điểm thưởng
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Trả lời càng nhanh và giữ chuỗi đúng liên tiếp để cộng thêm điểm thưởng tốc độ và leo
              hạng trực tiếp sau mỗi câu.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700 font-display font-bold">
              03
            </div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Xem báo cáo chi tiết từng chuyên đề
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Cuối lượt chơi, hệ thống thống kê điểm mạnh/yếu theo từng thì ngữ pháp, từ vựng ăn
              uống, giải thích từng câu và cho phép tải file CSV.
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
                  Xem trước 3 câu mẫu · {previewQuiz.difficulty} ·{' '}
                  {previewQuiz.questions.length} câu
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
              {previewQuiz.questions.slice(0, 3).map((sq, idx) => (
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
              </div>
              <button
                type="button"
                onClick={() => {
                  const targetId = previewQuiz.id;
                  setPreviewQuiz(null);
                  onStartQuiz(targetId, playerName.trim() || 'Học viên', avatar);
                }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Chơi Bài Này Ngay</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
