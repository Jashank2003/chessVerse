import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import MatchManager from './matchManager.js';


export function setupSocket(server){

    const io = new Server(server,{
      cors: {
         origin: "http://localhost:5173",
         methods: ["GET", "POST"],
        credentials: true
  }
        },
    // pingTimeout / pingInterval can be tuned in production
        );
    
    const manager = new MatchManager(io);

   // Socket auth middleware (expects token in handshake.auth.token)
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.query?.token;
      if (!token) return next(new Error("Authentication error"));
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      // Attach user information to socket for later use
      socket.user = {
        userId: payload.userId,
        username: payload.username,
        email: payload.email,
      };
      next();
    } catch (err) {
      next(new Error("Authentication error"));
    }
  });

    io.on("connection", (socket) => {
    console.log("socket connected:", socket.id, "user:", socket.user?.username);

    // Random matchmaking
    socket.on("match:random", () => {
      manager.enqueueRandom(socket, socket.user);
    });

    // Create named room
    socket.on("room:create", ({ roomId }, cb) => {
      const res = manager.createRoom(socket, socket.user, roomId);
      if (cb) cb(res);
    });

    // Join named room
    socket.on("room:join", ({ roomId }, cb) => {
      const res = manager.joinRoom(socket, socket.user, roomId);
      if (cb) cb(res);
    });

    // Leave queue
    socket.on("leave:queue", () => {
      manager.leaveQueue(socket);
    });

    // Game move (expects from/to/promotion)
    socket.on("game:move", async ({ roomId, from, to, promotion }, cb) => {
      console.log("[SERVER] game:move received", { socketId: socket.id, user: socket.user, roomId, from, to, promotion });
      try {
        const move = { from, to, promotion };
        const res = await manager.handleMove(socket, roomId, move);
         console.log("[SERVER] handleMove result ->", res);
        if (cb) cb(res);
      } catch (err) {
        console.error("[SERVER] game:move error:", err);
        if (cb) cb({ ok: false, error: "Server error" });
      }
    });

    // Optional: handle direct disconnect
    socket.on("disconnect", (reason) => {
      console.log("socket disconnected:", socket.id, reason);
      manager.handleDisconnect(socket);
    });
  });

  return io;



};

