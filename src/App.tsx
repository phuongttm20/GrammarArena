import { useMemo, useState } from 'react';
import { CountdownView } from './components/CountdownView.tsx';
import { FinalReportView } from './components/FinalReportView.tsx';
import { HomeView } from './components/HomeView.tsx';
import { LobbyView } from './components/LobbyView.tsx';
import { Navbar } from './components/Navbar.tsx';
import { QuestionPlayView } from './components/QuestionPlayView.tsx';
import { QuestionResultView } from './components/QuestionResultView.tsx';
import { useQuizSocket } from './hooks/useQuizSocket.ts';
import { soundFX } from './utils/sound.ts';

export default function App() {
  const {
    connected,
    roomState,
    openRooms,
    errorMsg,
    busy,
    createRoom,
    joinRoom,
    switchQuiz,
    startGame,
    submitAnswer,
    endQuestionEarly,
    nextQuestion,
    restartLobby,
    leaveRoom,
    clearError,
  } = useQuizSocket();

  const [muted, setMuted] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const initialPin = useMemo(() => {
    if (typeof window === 'undefined') return '';
    const params = new URLSearchParams(window.location.search);
    const p = params.get('pin') || '';
    return p.replace(/[^0-9]/g, '').slice(0, 6);
  }, []);

  const handleToggleMute = () => {
    setMuted((prev) => {
      const next = !prev;
      soundFX.muted = next;
      return next;
    });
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
        inRoom={Boolean(roomState)}
        muted={muted}
        onToggleMute={handleToggleMute}
        onCreateRoomClick={() => setShowCreateModal(true)}
        onLeaveRoomClick={leaveRoom}
        onNavigateSection={handleNavigateSection}
      />

      {!connected && (
        <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs font-medium text-amber-800">
          Đang kết nối lại tới máy chủ trò chơi...
        </div>
      )}

      <div className="flex-1">
        {!roomState && (
          <HomeView
            openRooms={openRooms}
            initialPin={initialPin}
            busy={busy}
            errorMsg={errorMsg}
            onJoinRoom={joinRoom}
            onCreateRoom={createRoom}
            onClearError={clearError}
            showCreateModal={showCreateModal}
            onCloseCreateModal={() => setShowCreateModal(false)}
            onOpenCreateModal={() => setShowCreateModal(true)}
          />
        )}

        {roomState?.phase === 'LOBBY' && (
          <LobbyView
            room={roomState}
            errorMsg={errorMsg}
            onStartGame={startGame}
            onSwitchQuiz={switchQuiz}
          />
        )}

        {roomState?.phase === 'COUNTDOWN' && <CountdownView room={roomState} />}

        {roomState?.phase === 'QUESTION' && (
          <QuestionPlayView
            room={roomState}
            onSubmitAnswer={submitAnswer}
            onEndQuestionEarly={endQuestionEarly}
          />
        )}

        {roomState?.phase === 'QUESTION_RESULT' && (
          <QuestionResultView room={roomState} onNextQuestion={nextQuestion} />
        )}

        {roomState?.phase === 'FINAL_REPORT' && (
          <FinalReportView
            room={roomState}
            onRestartLobby={restartLobby}
            onLeaveRoom={leaveRoom}
          />
        )}
      </div>

      <footer className="border-t border-slate-200/80 bg-white py-6 text-center text-xs text-slate-500">
        GrammarArena · Hệ thống trắc nghiệm ngữ pháp &amp; từ vựng tiếng Anh trực tiếp
      </footer>
    </div>
  );
}
