import { useNavigate } from "react-router-dom";

export default function CreateRoom() {
  const navigate = useNavigate();

  const handleCreate = () => {
    // later via socket → server will give real roomId
    const roomId = Math.random().toString(36).substring(2, 8);
    navigate(`/room/${roomId}`);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-900 text-white">
      <h1 className="text-3xl font-bold mb-6">Create Room</h1>

      <button
        onClick={handleCreate}
        className="mt-4 p-4 bg-blue-600 hover:bg-blue-700 rounded-lg"
      >
        Create & Continue
      </button>
    </div>
  );
}
