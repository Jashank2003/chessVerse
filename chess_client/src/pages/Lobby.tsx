import { Link } from "react-router-dom";
import { useGameStore } from "../store/gameStore";
import { useSocket } from "../socket/useSocket";
import lobbyBg from "../assets/lobbybg.mp4";
import { useAuthStore } from "../store/authStore";
import { useState } from "react";

export default function Lobby() {

  const { isSearching } = useGameStore();
  const { joinQueue, leaveQueue } = useSocket();

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  return (
    <>
    <div className="relative min-h-screen w-full flex items-center justify-center text-white overflow-hidden">

      {/* Background Video */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute top-0 left-0 w-full h-full object-cover -z-10"
      >
        <source src={lobbyBg} type="video/mp4" />
      </video>

      {/* Lighter Overlay */}
      <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px] -z-5"></div>

      {/* Logo (Top Left) */}
      <div className="absolute top-6 left-6 flex items-center gap-2">
        <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center">
          ♟️
        </div>
        <span className="text-xl font-semibold drop-shadow-lg">ChessVerse</span>
      </div>

      {/* Profile Button (Disabled) */}
      <button
  onClick={() => setIsProfileOpen(true)}
  className="absolute top-6 right-6 p-3 rounded-full bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 transition cursor-pointer"
>
  👤
</button>   

      {/* CONTENT */}
      <div className="z-10 text-center">
        <h1 className="text-6xl font-extrabold mb-14 tracking-wide drop-shadow-xl">
          ♟️ Chess Lobby
        </h1>

        <div className="flex flex-col gap-8 w-[350px] mx-auto">

          {/* Create Room */}
          <Link
            to="/create-room"
            className="
            py-5 text-lg rounded-2xl shadow-xl text-center
            bg-white/10 backdrop-blur-lg border border-white/20
            hover:bg-white/20 transition-all duration-300
            "
            >
            Create Room (Coming soon…)
          </Link>

          {/* Join Room */}
          <Link
            to="/join-room"
            className="
            py-5 text-lg rounded-2xl shadow-xl text-center
            bg-white/10 backdrop-blur-lg border border-white/20
            hover:bg-white/20 transition-all duration-300
            "
            >
            Join Room (Coming soon…)
          </Link>

          {/* Random Matchmaking */}
          {!isSearching ? (
            <button
            onClick={joinQueue}
            className="
            py-5 text-lg rounded-2xl shadow-xl 
            bg-purple-600/80 border border-purple-300/20
                hover:bg-purple-700 transition-all duration-300 cursor-pointer
                "
                >
              Random Matchmaking
            </button>
          ) : (
            <button
            onClick={leaveQueue}
            className="
            py-5 text-lg rounded-2xl shadow-xl
            bg-red-600/80 border border-red-300/20
                hover:bg-red-700 transition-all duration-300
              "
            >
              🔍 Searching... (Click to cancel)
            </button>
          )}
        </div>
      </div>
    </div>
    {/* PROFILE SIDEBAR */}
{isProfileOpen && (
  <div className="fixed inset-0 z-[200] flex">

    {/* Dark overlay */}
    <div
      className="flex-1 bg-black/50 backdrop-blur-sm"
      onClick={() => setIsProfileOpen(false)}
    ></div>

    {/* Right Sidebar */}
    <div
      className="
        w-[350px] h-full 
        bg-gradient-to-b from-gray-900/95 to-black/95
        backdrop-blur-2xl
        border-l border-white/10 
        shadow-2xl
        animate-slideLeft
        relative
        overflow-y-auto
      "
    >

      {/* Neon Top Bar */}
      <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 shadow-lg"></div>

      {/* Header */}
      <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 mt-8 text-center tracking-wide">
        Player Profile
      </h2>

      {/* Avatar */}
      <div className="flex justify-center mt-8">
        <div className="
          relative w-28 h-28 rounded-full p-[3px]
          bg-gradient-to-tr from-purple-500 to-blue-500
          shadow-[0_0_20px_rgba(138,43,226,0.5)]
        ">
          <div className="w-full h-full rounded-full bg-gray-900 flex items-center justify-center text-5xl">
            👤
          </div>
        </div>
      </div>

      {/* Name + Email */}
      <div className="text-center mt-5">
        <p className="text-xl font-semibold">{user?.username}</p>
        <p className="text-sm text-gray-300">{user?.email}</p>
      </div>

      {/* Rank Badge */}
      <div className="flex justify-center mt-4">
        <span
          className="
            px-4 py-2 rounded-full text-sm font-semibold 
            bg-white/10 border border-white/20 
            shadow-md
          "
        >
          ⭐ {user.level >= 15 ? "Gold" : user.level >= 7 ? "Silver" : "Bronze"} Rank
        </span>
      </div>

      {/* user Cards */}
      <div className="grid grid-cols-3 gap-4 mt-8 px-6">
        <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center shadow-lg">
          <p className="text-lg font-bold text-green-400">{user.wins}</p>
          <p className="text-xs mt-1 text-gray-300">Wins</p>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center shadow-lg">
          <p className="text-lg font-bold text-red-400">{user.losses}</p>
          <p className="text-xs mt-1 text-gray-300">Losses</p>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center shadow-lg">
          <p className="text-lg font-bold text-yellow-400">{user.draws}</p>
          <p className="text-xs mt-1 text-gray-300">Draws</p>
        </div>
      </div>

      {/* Level Progress */}
      <div className="mt-10 px-8">
        <p className="text-sm text-gray-300">Level {user.level}</p>

        <div className="mt-2 w-full bg-gray-800 h-3 rounded-full overflow-hidden border border-white/10">
          <div
            className="
              h-full bg-gradient-to-r from-purple-500 to-blue-500
              shadow-[0_0_12px_rgba(138,43,226,0.6)]
            "
            style={{ width: `${Math.min((user.level % 10) * 10, 100)}%` }}
          ></div>
        </div>
      </div>

      {/* Logout Button */}
      <div className="mt-10 px-8">
        <button
          onClick={() => {
            logout();
            window.location.href = "/login";
          }}
          className="
            w-full py-3 rounded-xl 
            bg-gradient-to-r from-red-600 to-red-700
            border border-red-400/30
            hover:brightness-110 transition-all duration-300
            shadow-[0_0_15px_rgba(255,0,0,0.4)]
            font-semibold
          "
        >
          Logout
        </button>
      </div>
    </div>
  </div>
)}

          </>
  );
}
