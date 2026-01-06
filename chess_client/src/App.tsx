import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useAuthStore } from "./store/authStore";
import { Toaster } from "react-hot-toast";

import Login from "./pages/Login";
import Lobby from "./pages/Lobby";
import CreateRoom from "./pages/CreateRoom";
import JoinRoom from "./pages/JoinRoom";

import Game from "./pages/Game";


function App() {
  const loadUser = useAuthStore((state) => state.loadUser);
  const token = useAuthStore((state) => state.token);

  const navigate = useNavigate();

  // Load user on page refresh
  useEffect(() => {
    loadUser();
  }, []);

  // Navigate to lobby when logged in
  useEffect(() => {
    if (token) {
      navigate("/lobby");
    }
  }, [token]);

  return (
    <>
      <Toaster position="top-center" />
    <Routes>
      <Route path="/" element={<Login />} />

      <Route path="/lobby" element={<Lobby />} />

      <Route path="/create-room" element={<CreateRoom />} />
      <Route path="/join-room" element={<JoinRoom />} />
      {/* <Route path="/room/:roomId" element={<WaitingRoom />} /> */}
      <Route path="/room/:roomId" element={<Game />} />
     
    </Routes>
</>
  );
}

export default function WrappedApp() {
  return (
    <BrowserRouter>
      <App />
    </BrowserRouter>
  );
}
