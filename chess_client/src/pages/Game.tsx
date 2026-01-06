import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { Chess } from "chess.js";
import { Chessboard } from "react-chessboard";
import { useGameStore } from "../store/gameStore";
import { useSocket } from "../socket/useSocket";
import { useAuthStore } from "../store/authStore";
import toast from "react-hot-toast";

export default function Game() {

  const [showGameOver, setShowGameOver] = useState(false);
const [gameOverMessage, setGameOverMessage] = useState("");

  const { roomId: paramRoomId } = useParams<{ roomId: string }>();
  const { socket, sendMove } = useSocket();
  const authUser = useAuthStore((s) => s.user);

  const roomIdFromStore = useGameStore((s) => s.roomId);
  const opponent = useGameStore((s) => s.opponent);
  const color = useGameStore((s) => s.color);
  const fen = useGameStore((s) => s.fen);
  const turn = useGameStore((s) => s.turn);
  const moves = useGameStore((s) => s.moves);
  const gameOver = useGameStore((s) => s.gameOver);

  const chessRef = useRef(new Chess());
  const [position, setPosition] = useState<string>(fen || "start");
  
  useEffect(() => {
  if (!gameOver) return;
  console.log("[Game] gameOver event:", gameOver);
  // gameOver from server likely contains { outcome, fen } where outcome could be "1-0", "0-1", "draw"
  const outcome = (gameOver as any).outcome;
  if (!outcome) {
    setGameOverMessage("Game ended.");
    setShowGameOver(true);
    return;
  }
  if (outcome === "draw") {
    setGameOverMessage("Game Drawn");
    setShowGameOver(true);
  } else {
    // map to winner: in your server you used "1-0" or "0-1"
    // winner is white for "1-0"
    const winner = outcome === "1-0" ? "white" : outcome === "0-1" ? "black" : null;
    if (winner) {
      const youWon = winner === color;
      if (youWon) setGameOverMessage("🏆 You won!");
      else setGameOverMessage("You lost — opponent won.");
      setShowGameOver(true);
    } else {
      setGameOverMessage("Game ended: " + outcome);
      setShowGameOver(true);
    }

      // Auto-redirect in 5 seconds
  const timer = setTimeout(() => {
    window.location.href = "/lobby"; 
  }, 5000);
  return () => clearTimeout(timer);
  }

}, [gameOver]);

  useEffect(() => {
    console.log("[Game] store update ->", {
      roomIdFromStore,
      opponent,
      color,
      fen,
      turn,
      moves,
      gameOver,
      paramRoomId,
    });
  }, [roomIdFromStore, opponent, color, fen, turn, moves, gameOver, paramRoomId]);

  useEffect(() => {
    if (!fen) return;

    try {
      chessRef.current.load(fen);
      setPosition(fen);
    } catch {
      chessRef.current.reset();
      setPosition("start");
    }
     const turnToMove = chessRef.current.turn();

  // If you are the one whose turn it is AND you are in check right now
  if (turnToMove === myPlayerColor && chessRef.current.inCheck()) {
    toast.error("⚠️ Your king is in check!");
  }
  }, [fen]);

  const myPlayerColor = color === "white" ? "w" : color === "black" ? "b" : null;

  const sendMoveWithTimeout = (
    roomId: string,
    from: string,
    to: string,
    promotion = "q",
    timeoutMs = 4000
  ) =>
    new Promise<any>((resolve) => {
      let done = false;

      const timer = setTimeout(() => {
        if (done) return;
        done = true;
        resolve({ ok: false, error: "timeout" });
      }, timeoutMs);

      sendMove(roomId, from, to, promotion)
        .then((res) => {
          if (done) return;
          done = true;
          clearTimeout(timer);
          resolve(res);
        })
        .catch((err) => {
          if (done) return;
          done = true;
          clearTimeout(timer);
          resolve({ ok: false, error: String(err) });
        });
    });

const onPieceDrop = async ({
  sourceSquare,
  targetSquare,
  piece
}: {
  sourceSquare: string;
  targetSquare: string;
  piece: string;
}) => {

  console.log("[DROP EVENT given]", { sourceSquare, targetSquare, piece });

  if (!socket || !myPlayerColor) {
    toast.error("Socket or color not ready");
    return false;
  }

  const chess = chessRef.current;
  const squarePiece = chess.get(sourceSquare);

  if (!squarePiece) {
    toast.error("No piece on that square!");
    return false;
  }

  if (squarePiece.color !== myPlayerColor) {
    toast.error("That's not your piece!");
    return false;
  }

  if (chess.turn() !== myPlayerColor) {
    toast.error("Not your turn!");
    return false;
  }

  const localMove = chess.move({
    from: sourceSquare,
    to: targetSquare,
    promotion: "q",
  });

  if (!localMove) {
    toast.error("Illegal move!");
    return false;
  }

  setPosition(chess.fen());
   console.log("[DROP] optimistic FEN:", chess.fen());

   if (chess.isCheckmate()) toast.success("♚ Checkmate (optimistic)");
  else if (chess.inCheck()) toast("⚠️ You gave Check");

  const res = await sendMoveWithTimeout(
    paramRoomId || roomIdFromStore!,
    sourceSquare,
    targetSquare
  );

  if (!res.ok) {
    chess.undo();
    setPosition(chess.fen());
    toast.error(res.error || "Move rejected by server");
    return false;
  }

  return true;
};


  if (!color || !socket) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white">
        <h1>Loading Game...</h1>
      </div>
    );
  }

  if (!fen) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white">
        <h1>Waiting for opponent...</h1>
      </div>
    );
  }

  return (
    <>
  <div className="min-h-screen bg-gray-900 text-white p-6 flex flex-col items-center">

    {/* Players Info & Turn */}
    <div className="w-full max-w-4xl flex justify-between items-center mb-6">
      {/* Opponent Info */}
      <div className="flex flex-col items-center">
        <div className="bg-gray-800/80 backdrop-blur-md p-3 rounded-xl shadow-md w-48 text-center">
          <h3 className="text-lg font-semibold mb-1">{opponent?.username || "Waiting..."}</h3>
          <p className="text-sm text-gray-300">Opponent</p>
        </div>
      </div>

      {/* Turn Info */}
      <div className="flex flex-col items-center">
        <div className="bg-gray-700/70 backdrop-blur-sm px-6 py-3 rounded-2xl shadow-lg text-center">
          <p className="text-sm text-gray-300 mb-1">You are: <b>{color}</b></p>
          <p className="text-md font-bold text-white">Turn: {turn}</p>
        </div>
      </div>

      {/* Your Info */}
      <div className="flex flex-col items-center">
        <div className="bg-gray-800/80 backdrop-blur-md p-3 rounded-xl shadow-md w-48 text-center">
          <h3 className="text-lg font-semibold mb-1">{authUser?.username}</h3>
          <p className="text-sm text-gray-300">You</p>
        </div>
      </div>
    </div>

    {/* Chessboard */}
    <div className="w-full flex justify-center">
      <div className="bg-gray-800 p-4 rounded-2xl shadow-xl"
           style={{ maxWidth: "600px", width: "100%" }}>
        <Chessboard
          options={{
            position: position,
            boardOrientation: color, // "white" or "black"
            onPieceDrop: onPieceDrop,
        }}
        />
      </div>
    </div>
  </div>
  {showGameOver && (
  <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
    <div className="bg-gray-800 text-white p-8 rounded-2xl shadow-2xl max-w-sm text-center">
      <h2 className="text-2xl font-bold mb-4">{gameOverMessage}</h2>
      <p className="text-gray-300">Redirecting to lobby in 5 seconds…</p>
    </div>
  </div>
)}
        </>
);
}

