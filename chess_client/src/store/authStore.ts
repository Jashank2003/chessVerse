import { create } from "zustand";

export const useAuthStore = create((set) => ({
  user: null,
  token: null,
  loading: false,

  signup: async (email,username, password) => {
    set({ loading: true });

    const res = await fetch("http://localhost:4000/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email,username, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      set({ loading: false });
      throw new Error(data.message);
    }

    console.log("SIGNUP RESPONSE:", data);

    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    
    set({
        user: data.user,
      token: data.token,
      loading: false,
    });
  },

  login: async (email, password) => {
      set({ loading: true });
      
      const res = await fetch("http://localhost:4000/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    
    if (!res.ok) {
        set({ loading: false });
        throw new Error(data.message);
    }
    
    console.log("LOGIN RESPONSE:", data);
    
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));

    set({
      user: data.user,
      token: data.token,
      loading: false,
    });
  },

  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    set({ user: null, token: null });
  },

  loadUser: () => {
  const token = localStorage.getItem("token");
  const user = localStorage.getItem("user");

  if (!token || !user) return;

  set({
    token,
    user: JSON.parse(user),
  });
},

}));
