import { Chess } from 'chess.js';
import { nanoid} from 'nanoid';



// MATCH MANAGER

export default class MatchManager{
    constructor(io){
        this.io = io;
        this.queue = [];    // matchmaking queue {socket,user}
        this.rooms = new Map(); // roomId -> roomState
        this.roomMoveQueues = new Map(); // roomId -> [{socket,move,resolve}]
    }
    
    // ---------- Matchmaking: enqueue a socket for random pairing ----------
    
  enqueueRandom(socket, user) {
    // avoid duplicates
    if (this.queue.find((q) => q.socket.id === socket.id)) {
        socket.emit("queue:status", { status: "already_in_queue" });
      return;
    }

    this.queue.push({ socket, user });
    socket.emit("queue:status", { status: "waiting" });
    console.log("Matchmaking queue Peoples:", this.queue.length);

    // If we have two players, create a match immediately
    if (this.queue.length >= 2) {
      const p1 = this.queue.shift();
      const p2 = this.queue.shift();
      this.createMatchFromPlayers(p1.socket, p1.user, p2.socket, p2.user);
      console.log("Match created from Matchmaking queue:",p1.user,p2.user);
    }
  }

  // ---------- Create a match between two connected sockets ----------

  createMatchFromPlayers(s1,u1,s2,u2){
    const roomId = nanoid(8);
    const chess = new Chess();

    //Randomizing chess board color
    const whiteFirst = Math.random() < 0.5;
    const white = whiteFirst ? { socket: s1, user: u1 } : { socket: s2, user: u2 };
    const black = whiteFirst ? { socket: s2, user: u2 } : { socket: s1, user: u1 };

    const room = {
        roomId,
        chess,
        whiteSocketId: white.socket.id,
        blackSocketId: black.socket.id,
        whiteUser: white.user,
        blackUser: black.user,
        moves:[],
        lastActivity: Date.now(),
        waiting: false,
    };

    this.rooms.set(roomId,room);
    white.socket.join(roomId);
    black.socket.join(roomId);

    // notify players of match start
    white.socket.emit("match:started", { roomId, color: "white", opponent: black.user });
    black.socket.emit("match:started", { roomId, color: "black", opponent: white.user });
    console.log("Match created from players:",white.user,black.user);

    // broadcast initial game state to the room
    this.io.to(roomId).emit("game:update", {
      fen: chess.fen(),
      turn: chess.turn(),
      moves: [],
    });

    return roomId;
    }

      // ---------- Create a named room (creator waits for opponent) ----------
  createRoom(socket, user, requestedRoomId = null) {
    const roomId = requestedRoomId || nanoid(8);
    if (this.rooms.has(roomId)) {
      // if exists and waiting, return error to caller
      const existing = this.rooms.get(roomId);
      if (!existing.waiting) {
        // already has two players / active
        return { ok: false, error: "Room already exists and is active" };
      }
    }

    const chess = new Chess();
    const room = {
      roomId,
      chess,
      whiteSocketId: socket.id, // creator initially assigned white; will randomize when someone joins
      blackSocketId: null,
      whiteUser: user,
      blackUser: null,
      moves: [],
      lastActivity: Date.now(),
      waiting: true,
    };

    this.rooms.set(roomId, room);
    socket.join(roomId);

    // notify creator
    socket.emit("room:created", { roomId });
    return { ok: true, roomId };
  }

  // ---------- Join an existing named room ----------
  joinRoom(socket, user, roomId) {
    const room = this.rooms.get(roomId);
    if (!room) return { ok: false, error: "Room not found" };

    // check if already full
    const clients = this.io.sockets.adapter.rooms.get(roomId);
    const size = clients ? clients.size : 0;
    if (size >= 2) return { ok: false, error: "Room full" };

    room.blackSocketId = socket.id;
    room.blackUser = user;
    room.waiting = false;

    // randomize colors between creator and joiner to keep fairness
    const swap = Math.random() < 0.5;
    if (swap) {
      // swap socket ids and users
      const tmpId = room.whiteSocketId;
      const tmpUser = room.whiteUser;
      room.whiteSocketId = room.blackSocketId;
      room.whiteUser = room.blackUser;
      room.blackSocketId = tmpId;
      room.blackUser = tmpUser;
    }

    socket.join(roomId);

    const whiteSocket = this.io.sockets.sockets.get(room.whiteSocketId);
    const blackSocket = this.io.sockets.sockets.get(room.blackSocketId);

    whiteSocket?.emit("match:started", { roomId, color: "white", opponent: room.blackUser });
    blackSocket?.emit("match:started", { roomId, color: "black", opponent: room.whiteUser });

    // broadcast initial board state
    this.io.to(roomId).emit("game:update", {
      fen: room.chess.fen(),
      turn: room.chess.turn(),
      moves: room.moves,
    });

    return { ok: true, roomId };
  }

  // ---------- Handle a move request; uses per-room queue to serialize ----------
  handleMove(socket, roomId, move) {
    const room = this.rooms.get(roomId);
    if (!room) return { ok: false, error: "Room not found" };

    // Push into room queue — return a Promise resolved when processed
    return new Promise((resolve) => {
      const queue = this.roomMoveQueues.get(roomId) || [];
      queue.push({ socket, move, resolve });
      this.roomMoveQueues.set(roomId, queue);

      // If queue length === 1 then start processing immediately
      if (queue.length === 1) {
        this._processRoomQueue(roomId);
      }
    });
  }

    // Internal: process queued moves for a room sequentially
  async _processRoomQueue(roomId) {
    const queue = this.roomMoveQueues.get(roomId);
    if (!queue || queue.length === 0) {
      this.roomMoveQueues.delete(roomId);
      return;
    }

    const item = queue[0]; // first task
    const { socket, move, resolve } = item;
    const room = this.rooms.get(roomId);

    if (!room) {
      // resolve with error and pop
      resolve({ ok: false, error: "Room not found" });
      queue.shift();
      this.roomMoveQueues.set(roomId, queue);
      // process next
      this._processRoomQueue(roomId);
      return;
    }

    try {
      const chess = room.chess;

      // determine player's color
      const playerColor = socket.id === room.whiteSocketId ? "w" : "b";
      if (chess.turn() !== playerColor) {
        resolve({ ok: false, error: "Not your turn" });
      } else {
        // perform move validation using chess.js
        const result = chess.move(move); // move: { from, to, promotion? }
        if (!result) {
          resolve({ ok: false, error: "Invalid move" });
        } else {
          // success
          room.moves.push(result.san);
          room.lastActivity = Date.now();

          // broadcast updated fen & move to room
          this.io.to(roomId).emit("game:moved", {
            move: result.san,
            fen: chess.fen(),
            turn: chess.turn(),
          });

          // game over check
          if (chess.isGameOver()) {
            let outcome = "draw";
            if (chess.isCheckmate()) {
              outcome = chess.turn() === "b" ? "1-0" : "0-1";
              // note: chess.turn() returns side to move AFTER move, so winner is opposite.
            }

            this.io.to(roomId).emit("game:over", { outcome, fen: chess.fen() });
            // cleanup room after emitting game over
            this.rooms.delete(roomId);
          }

          resolve({ ok: true });
        }
      }
    } catch (err) {
      resolve({ ok: false, error: "Server error" });
    } finally {
      // remove processed item and continue with next
      const q = this.roomMoveQueues.get(roomId) || [];
      q.shift();
      if (q.length === 0) this.roomMoveQueues.delete(roomId);
      else this.roomMoveQueues.set(roomId, q);

      // next tick: process next
      if ((this.roomMoveQueues.get(roomId) || []).length > 0) {
        // small delay to avoid tight loops
        setImmediate(() => this._processRoomQueue(roomId));
      }
    }
  }

    // Remove a socket from matchmaking queue
  leaveQueue(socket) {
    this.queue = this.queue.filter((q) => q.socket.id !== socket.id);
    console.log("this socket is leaving queue", socket.id);
  }

  // Handle socket disconnect: remove from queue and notify opponent if in a room
  handleDisconnect(socket) {
    // remove from matchmaking queue
    this.leaveQueue(socket);

    // find any room where this socket was playing
    for (const [roomId, room] of this.rooms.entries()) {
      if (room.whiteSocketId === socket.id || room.blackSocketId === socket.id) {
        const oppId = room.whiteSocketId === socket.id ? room.blackSocketId : room.whiteSocketId;
        const oppSocket = this.io.sockets.sockets.get(oppId);
        oppSocket?.emit("opponent:disconnected", { roomId });
        // optionally keep the room for reconnection — here we delete it after notifying
        this.rooms.delete(roomId);
      }
    }
  }

}

