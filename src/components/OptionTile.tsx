import type { ReactNode } from 'react';

export const OPTION_META = [
  {
    letter: 'A',
    shape: '▲',
    bg: 'bg-[#E11D48]',
    hoverBg: 'hover:bg-[#BE123C]',
    softBg: 'bg-rose-50',
    border: 'border-rose-300',
    text: 'text-rose-700',
    bar: 'bg-[#E11D48]',
  },
  {
    letter: 'B',
    shape: '◆',
    bg: 'bg-[#2563EB]',
    hoverBg: 'hover:bg-[#1D4ED8]',
    softBg: 'bg-blue-50',
    border: 'border-blue-300',
    text: 'text-blue-700',
    bar: 'bg-[#2563EB]',
  },
  {
    letter: 'C',
    shape: '●',
    bg: 'bg-[#D97706]',
    hoverBg: 'hover:bg-[#B45309]',
    softBg: 'bg-amber-50',
    border: 'border-amber-300',
    text: 'text-amber-800',
    bar: 'bg-[#D97706]',
  },
  {
    letter: 'D',
    shape: '■',
    bg: 'bg-[#059669]',
    hoverBg: 'hover:bg-[#047857]',
    softBg: 'bg-emerald-50',
    border: 'border-emerald-300',
    text: 'text-emerald-700',
    bar: 'bg-[#059669]',
  },
] as const;

interface OptionButtonProps {
  index: 0 | 1 | 2 | 3;
  label: string;
  selected: boolean;
  disabled: boolean;
  feedbackState?: 'correct' | 'wrong' | 'dimmed';
  onClick?: () => void;
  rightSlot?: ReactNode;
}

export function OptionButton({
  index,
  label,
  selected,
  disabled,
  feedbackState,
  onClick,
  rightSlot,
}: OptionButtonProps) {
  const meta = OPTION_META[index];

  let ringClass = '';
  let opacityClass = '';
  if (feedbackState === 'correct') {
    ringClass = 'ring-4 ring-emerald-500 ring-offset-2 scale-[1.01]';
  } else if (feedbackState === 'wrong') {
    ringClass = 'ring-4 ring-rose-600 ring-offset-2';
  } else if (feedbackState === 'dimmed') {
    opacityClass = 'opacity-45';
  } else if (selected) {
    ringClass = 'ring-4 ring-slate-900 ring-offset-2 scale-[1.01]';
  } else if (disabled) {
    opacityClass = 'opacity-75';
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`group relative flex min-h-[88px] w-full items-center justify-between gap-4 rounded-xl px-5 py-4 text-left text-white shadow-sm transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 ${
        meta.bg
      } ${!disabled ? `${meta.hoverBg} cursor-pointer active:translate-y-0.5` : 'cursor-default'} ${ringClass} ${opacityClass}`}
    >
      <div className="flex items-center gap-4 min-w-0">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-black/20 text-lg font-bold">
          {meta.shape}
        </span>
        <div className="min-w-0">
          <span className="block text-xs font-semibold text-white/80">
            Đáp án {meta.letter}
          </span>
          <span className="font-display block text-lg sm:text-xl font-semibold leading-snug text-white">
            {label}
          </span>
        </div>
      </div>
      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </button>
  );
}
