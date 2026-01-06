//src/socket/useSocket.ts
import { useEffect } from "react";
import { useSocketContext } from "../socket/SocketProvider";
import { useAuthStore } from "../store/authStore";
import { useGameStore } from "../store/gameStore";
import { useNavigate } from "react-router-dom";

export function useSocket() {
  const { socket } = useSocketContext();
  const token = useAuthStore(s => s.token);
  const navigate = useNavigate();

  const setMatch = useGameStore(s => s.setMatch);
  const setSearching = useGameStore(s => s.setSearching);
  const setGameUpdate = useGameStore(s => s.setGameUpdate);
  const applyMove = useGameStore(s => s.applyMove);
  const setGameOver = useGameStore(s => s.setGameOver);

  useEffect(() => {
      if (!socket || !token) return;

    // -------- Matchmaking Events --------
    socket.on("queue:status", ({ status }) => {
      setSearching(status === "waiting");
    });

    socket.on("match:started", ({ roomId, color, opponent }) => {
      setSearching(false);
      setMatch({ roomId, color, opponent });
      navigate(`/room/${roomId}`);
    });
    
    // -------- Game Events --------
    socket.on("game:update", (data) => setGameUpdate(data));
    socket.on("game:moved", (data) => applyMove(data));
    socket.on("game:over", (data) => setGameOver(data));
    
    socket.on("opponent:disconnected", () => {
      alert("Opponent disconnected");
      navigate("/lobby");
      useGameStore.getState().resetGame();
    });
    
    return () => {
        socket.off("queue:status");
        socket.off("match:started");
        socket.off("game:update");
        socket.off("game:moved");
        socket.off("game:over");
        socket.off("opponent:disconnected");
    };
}, [socket, token]);

// ---------- Actions ----------
const joinQueue = () => {
    console.log("SOCKET:", socket);
    socket?.emit("match:random");
    console.log("emit random matching..")   ;
    setSearching(true);
};

  const leaveQueue = () => {
    socket?.emit("leave:queue");
    setSearching(false);
  };

  const sendMove = (roomId: string, from: string, to: string, promotion?: string) => {
     console.log("[CLIENT] sendMove ->", { roomId, from, to, promotion, socketId: socket?.id, user: socket?.user });
    return new Promise((resolve) => {
      socket?.emit("game:move", { roomId, from, to, promotion }, (res: any) => {
         console.log("[CLIENT] sendMove callback ->", res);
        resolve(res);
      });
    });
  };

  return {
    socket,
    joinQueue,
    leaveQueue,
    sendMove,
  };
}
