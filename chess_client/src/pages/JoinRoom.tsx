import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function JoinRoom() {
  const [roomId, setRoomId] = useState("");
  const navigate = useNavigate();

  const handleJoin = () => {
    if (!roomId.trim()) return;
    navigate(`/room/${roomId}`);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-900 text-white">
      <h1 className="text-3xl font-bold mb-6">Join Room</h1>

      <input
        className="p-3 rounded bg-gray-800 text-white w-64 outline-none"
        placeholder="Enter Room ID"
        value={roomId}
        onChange={(e) => setRoomId(e.target.value)}
      />

      <button
        className="mt-4 p-3 bg-green-600 hover:bg-green-700 rounded-lg"
        onClick={handleJoin}
      >
        Join Room
      </button>
    </div>
  );
}
