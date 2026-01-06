import { useParams } from "react-router-dom";

export default function WaitingRoom() {
  const { roomId } = useParams();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-900 text-white">
      <h1 className="text-3xl font-bold">Room ID: {roomId}</h1>
      <p className="mt-4 text-gray-300">Waiting for opponent to join...</p>
    </div>
  );
}
