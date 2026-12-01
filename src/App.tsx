import { useState } from 'react';
import { CountdownView } from './components/CountdownView.tsx';
import { FinalReportView } from './components/FinalReportView.tsx';
import { HomeView } from './components/HomeView.tsx';
import { Navbar } from './components/Navbar.tsx';
import { QuestionPlayView } from './components/QuestionPlayView.tsx';
import { QuestionResultView } from './components/QuestionResultView.tsx';
import { useLocalQuizGame } from './hooks/useLocalQuizGame.ts';
import { soundFX } from './utils/sound.ts';

export default function App() {
  const {
    gameState,
    history,
    startQuiz,
    submitAnswer,
    nextQuestion,
    exitGame,
    resetHistory,
  } = useLocalQuizGame();

  const [muted, setMuted] = useState(false);
  const [lastPlayer, setLastPlayer] = useState<{ name: string; avatar: string }>({
    name: 'Học viên',
    avatar: '🎓',
  });

  const handleToggleMute = () => {
    setMuted((prev) => {
      const next = !prev;
      soundFX.muted = next;
      return next;
    });
  };

  const handleStartQuiz = (quizId: string, playerName: string, avatar: string) => {
    setLastPlayer({ name: playerName, avatar });
    startQuiz(quizId, playerName, avatar);
  };

  const handleNavigateSection = (sectionId: string) => {
    if (sectionId === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8FC] text-slate-900 flex flex-col">
      <Navbar
        inGame={Boolean(gameState)}
        muted={muted}
        onToggleMute={handleToggleMute}
        onExitGameClick={exitGame}
        onNavigateSection={handleNavigateSection}
      />

      <div className="flex-1">
        {!gameState && (
          <HomeView
            history={history}
            onStartQuiz={handleStartQuiz}
            onResetHistory={resetHistory}
          />
        )}

        {gameState?.phase === 'COUNTDOWN' && <CountdownView game={gameState} />}

        {gameState?.phase === 'QUESTION' && (
          <QuestionPlayView
            game={gameState}
            onSubmitAnswer={submitAnswer}
          />
        )}

        {gameState?.phase === 'QUESTION_RESULT' && (
          <QuestionResultView
            game={gameState}
            onNextQuestion={nextQuestion}
          />
        )}

        {gameState?.phase === 'FINAL_REPORT' && (
          <FinalReportView
            game={gameState}
            onPlayQuiz={(quizId) =>
              startQuiz(quizId, lastPlayer.name, lastPlayer.avatar)
            }
            onExitGame={exitGame}
          />
        )}
      </div>

      <footer className="border-t border-slate-200/80 bg-white py-6 text-center text-xs text-slate-500">
        GrammarArena · Trắc nghiệm ngữ pháp &amp; từ vựng tiếng Anh
      </footer>
    </div>
  );
}
