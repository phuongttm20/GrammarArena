import { Volume2, VolumeX } from 'lucide-react';

interface NavbarProps {
  inRoom: boolean;
  muted: boolean;
  onToggleMute: () => void;
  onCreateRoomClick: () => void;
  onLeaveRoomClick: () => void;
  onNavigateSection: (sectionId: string) => void;
}

export function Navbar({
  inRoom,
  muted,
  onToggleMute,
  onCreateRoomClick,
  onLeaveRoomClick,
  onNavigateSection,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => (inRoom ? onLeaveRoomClick() : onNavigateSection('top'))}
          className="font-display cursor-pointer text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600"
        >
          GrammarArena
        </button>

        {/* Zone 2: 4 single-line text nav links */}
        {!inRoom ? (
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => onNavigateSection('quick-play')}
              className="cursor-pointer hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Chơi ngay
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('quizzes')}
              className="cursor-pointer hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Kho bài thi
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('hall-of-fame')}
              className="cursor-pointer hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Bảng xếp hạng
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('guide')}
              className="cursor-pointer hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Hướng dẫn
            </button>
          </nav>
        ) : (
          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={onToggleMute}
              className="inline-flex cursor-pointer items-center gap-1.5 text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
              aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              <span>{muted ? 'Đang tắt tiếng' : 'Âm thanh bật'}</span>
            </button>
          </div>
        )}

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          {!inRoom ? (
            <button
              type="button"
              onClick={onCreateRoomClick}
              className="cursor-pointer rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              Chủ phòng: Tạo game
            </button>
          ) : (
            <button
              type="button"
              onClick={onLeaveRoomClick}
              className="cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              Rời phòng
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
