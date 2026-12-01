import { useCallback, useEffect, useRef, useState } from 'react';
import type { OpenRoomInfo, PublicRoomState } from '../types/quiz.ts';

interface Credentials {
  role: 'host' | 'player';
  pin: string;
  hostToken?: string;
  playerId?: string;
  playerToken?: string;
}

export function useQuizSocket() {
  const wsRef = useRef<WebSocket | null>(null);
  const credsRef = useRef<Credentials | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);
  const isUnmountedRef = useRef(false);

  const [connected, setConnected] = useState(false);
  const [roomState, setRoomState] = useState<PublicRoomState | null>(null);
  const [openRooms, setOpenRooms] = useState<OpenRoomInfo[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const sendMessage = useCallback((payload: Record<string, unknown>) => {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      setErrorMsg('Kết nối máy chủ đang gián đoạn, vui lòng thử lại sau giây lát.');
      return false;
    }
    ws.send(JSON.stringify(payload));
    return true;
  }, []);

  const connect = useCallback(() => {
    if (isUnmountedRef.current) return;
    if (
      wsRef.current &&
      (wsRef.current.readyState === WebSocket.OPEN ||
        wsRef.current.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      if (isUnmountedRef.current) return;
      setConnected(true);
      setErrorMsg(null);

      const creds = credsRef.current;
      if (creds) {
        if (creds.role === 'host' && creds.hostToken) {
          ws.send(
            JSON.stringify({
              type: 'host:rejoin',
              pin: creds.pin,
              hostToken: creds.hostToken,
            })
          );
        } else if (creds.role === 'player' && creds.playerId && creds.playerToken) {
          ws.send(
            JSON.stringify({
              type: 'player:rejoin',
              pin: creds.pin,
              playerId: creds.playerId,
              playerToken: creds.playerToken,
            })
          );
        }
      } else {
        ws.send(JSON.stringify({ type: 'lobby:subscribe' }));
      }
    };

    ws.onmessage = (event) => {
      let data: Record<string, unknown>;
      try {
        data = JSON.parse(String(event.data)) as Record<string, unknown>;
      } catch {
        return;
      }

      const type = data.type;
      if (type === 'lobby:open_rooms' && Array.isArray(data.openRooms)) {
        setOpenRooms(data.openRooms as OpenRoomInfo[]);
        return;
      }

      if (type === 'room:created') {
        const state = data.state as PublicRoomState;
        credsRef.current = {
          role: 'host',
          pin: String(data.pin),
          hostToken: String(data.hostToken),
        };
        setRoomState(state);
        setBusy(false);
        setErrorMsg(null);
        return;
      }

      if (type === 'player:joined') {
        const state = data.state as PublicRoomState;
        credsRef.current = {
          role: 'player',
          pin: String(data.pin),
          playerId: String(data.playerId),
          playerToken: String(data.playerToken),
        };
        setRoomState(state);
        setBusy(false);
        setErrorMsg(null);
        return;
      }

      if (type === 'room:state') {
        setRoomState(data.state as PublicRoomState);
        setBusy(false);
        return;
      }

      if (type === 'error') {
        setBusy(false);
        setErrorMsg(typeof data.message === 'string' ? data.message : 'Có lỗi xảy ra.');
      }
    };

    ws.onclose = () => {
      if (isUnmountedRef.current) return;
      setConnected(false);
      wsRef.current = null;
      if (reconnectTimerRef.current !== null) {
        window.clearTimeout(reconnectTimerRef.current);
      }
      reconnectTimerRef.current = window.setTimeout(() => {
        connect();
      }, 1500);
    };

    ws.onerror = () => {
      // Handled by onclose reconnect loop
    };
  }, []);

  useEffect(() => {
    isUnmountedRef.current = false;
    connect();
    return () => {
      isUnmountedRef.current = true;
      if (reconnectTimerRef.current !== null) {
        window.clearTimeout(reconnectTimerRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [connect]);

  const enterHostRoom = useCallback(
    (pin: string, hostName = 'Chủ phòng') => {
      setBusy(true);
      setErrorMsg(null);
      const ok = sendMessage({ type: 'host:enter_room', pin, hostName });
      if (!ok) setBusy(false);
    },
    [sendMessage]
  );

  const joinRoom = useCallback(
    (pin: string, name: string, avatar: string) => {
      setBusy(true);
      setErrorMsg(null);
      const ok = sendMessage({ type: 'player:join', pin, name, avatar });
      if (!ok) setBusy(false);
    },
    [sendMessage]
  );

  const switchQuiz = useCallback(
    (quizId: string) => {
      const creds = credsRef.current;
      if (!creds || creds.role !== 'host') return;
      sendMessage({
        type: 'host:switch_quiz',
        pin: creds.pin,
        hostToken: creds.hostToken,
        quizId,
      });
    },
    [sendMessage]
  );

  const startGame = useCallback(() => {
    const creds = credsRef.current;
    if (!creds || creds.role !== 'host') return;
    setErrorMsg(null);
    sendMessage({
      type: 'host:start_game',
      pin: creds.pin,
      hostToken: creds.hostToken,
    });
  }, [sendMessage]);

  const submitAnswer = useCallback(
    (questionIndex: number, optionIndex: number) => {
      const creds = credsRef.current;
      if (!creds || creds.role !== 'player') return;
      sendMessage({
        type: 'player:submit_answer',
        pin: creds.pin,
        playerId: creds.playerId,
        playerToken: creds.playerToken,
        questionIndex,
        optionIndex,
      });
    },
    [sendMessage]
  );

  const endQuestionEarly = useCallback(() => {
    const creds = credsRef.current;
    if (!creds || creds.role !== 'host') return;
    sendMessage({
      type: 'host:end_question_early',
      pin: creds.pin,
      hostToken: creds.hostToken,
    });
  }, [sendMessage]);

  const nextQuestion = useCallback(() => {
    const creds = credsRef.current;
    if (!creds || creds.role !== 'host') return;
    sendMessage({
      type: 'host:next_question',
      pin: creds.pin,
      hostToken: creds.hostToken,
    });
  }, [sendMessage]);

  const restartLobby = useCallback(
    (quizId?: string) => {
      const creds = credsRef.current;
      if (!creds || creds.role !== 'host') return;
      sendMessage({
        type: 'host:restart_lobby',
        pin: creds.pin,
        hostToken: creds.hostToken,
        quizId,
      });
    },
    [sendMessage]
  );

  const leaveRoom = useCallback(() => {
    sendMessage({ type: 'room:leave' });
    sendMessage({ type: 'lobby:subscribe' });
    credsRef.current = null;
    setRoomState(null);
    setErrorMsg(null);
  }, [sendMessage]);

  const clearError = useCallback(() => setErrorMsg(null), []);

  return {
    connected,
    roomState,
    openRooms,
    errorMsg,
    busy,
    enterHostRoom,
    joinRoom,
    switchQuiz,
    startGame,
    submitAnswer,
    endQuestionEarly,
    nextQuestion,
    restartLobby,
    leaveRoom,
    clearError,
  };
}
