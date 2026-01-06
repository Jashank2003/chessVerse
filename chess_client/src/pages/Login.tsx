import { useState } from "react";
import { useAuthStore } from "../store/authStore";
import { useNavigate } from "react-router-dom";
import loginBg from "../assets/loginbg.jpg";

function Login() {
  const login = useAuthStore((s) => s.login);
  const signup = useAuthStore((s) => s.signup);

  const navigate = useNavigate();

  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await signup(email, username, password);
      }

      navigate("/lobby");
    } catch (err: any) {
      setError(err.message);
    }
  };

   return (
    <div
      className="min-h-screen flex justify-center items-center bg-cover bg-center"
      style={{ backgroundImage: `url(${loginBg})` }}
    >
      {/* GLASSMORPHISM FORM BOX */}
      <form
        onSubmit={handleSubmit}
        className="w-80 p-8 rounded-xl flex flex-col gap-4 shadow-2xl bg-black/20 backdrop-blur-md border border-white/30"
      >
        <h2 className="text-3xl font-bold text-center text-white drop-shadow-md">
          {isLogin ? "Login" : "Sign Up"}
        </h2>

        {error && <p className="text-red-300 text-sm text-center">{error}</p>}

        {!isLogin && (
          <input
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="p-3 rounded bg-white/70 placeholder-gray-500 text-black border border-gray-300 focus:outline-none"
          />
        )}

        <input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="p-3 rounded bg-white/70 placeholder-gray-500 text-black border border-gray-300 focus:outline-none"
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="p-3 rounded bg-white/70 placeholder-gray-500 text-black border border-gray-300 focus:outline-none"
        />

        <button
          type="submit"
          className="cursor-pointer p-3 mt-2 bg-black/80 hover:bg-black text-white rounded font-medium shadow-md transition"
        >
          {isLogin ? "Login" : "Sign Up"}
        </button>

        <span
          className="text-sm text-blue-300 cursor-pointer mt-2 text-center hover:underline"
          onClick={() => setIsLogin(!isLogin)}
        >
          {isLogin ? "Create an account" : "Already have an account?"}
        </span>
      </form>
    </div>
  );
}

export default Login;