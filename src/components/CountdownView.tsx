import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import type { PublicRoomState } from '../types/quiz.ts';
import { soundFX } from '../utils/sound.ts';

interface CountdownViewProps {
  room: PublicRoomState;
}

export function CountdownView({ room }: CountdownViewProps) {
  const [secondsLeft, setSecondsLeft] = useState(3);

  useEffect(() => {
    const update = () => {
      if (!room.countdownEndsAt) return;
      const ms = Math.max(0, room.countdownEndsAt - Date.now());
      const nextSec = Math.max(1, Math.ceil(ms / 1000));
      setSecondsLeft((prev) => {
        if (prev !== nextSec) {
          soundFX.playCountdownBeep(nextSec === 1);
        }
        return nextSec;
      });
    };

    soundFX.playCountdownBeep(false);
    update();
    const timer = window.setInterval(update, 120);
    return () => window.clearInterval(timer);
  }, [room.countdownEndsAt]);

  return (
    <section className="mx-auto flex min-h-[70vh] max-w-4xl flex-col items-center justify-center px-4 py-12 text-center">
      <p className="text-sm font-semibold text-indigo-600">
        Câu hỏi {room.currentQuestionIndex + 1} / {room.totalQuestions} · {room.difficulty}
      </p>
      <h2 className="font-display mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
        Sẵn sàng tăng tốc!
      </h2>

      <motion.div
        key={secondsLeft}
        initial={{ scale: 0.75, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="font-mono-num mt-8 flex h-32 w-32 items-center justify-center rounded-3xl bg-indigo-600 text-6xl font-bold text-white shadow-lg"
      >
        {secondsLeft}
      </motion.div>

      <p className="mt-6 text-sm text-slate-500">
        Trả lời chính xác và nhanh nhất để nhận điểm thưởng tốc độ và chuỗi đúng!
      </p>
    </section>
  );
}
