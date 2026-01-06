import { create } from "zustand";

export const useGameStore = create((set) => ({
  roomId: null as string | null,
  color: null as "white" | "black" | null,
  opponent: null as { userId?: string; username?: string } | null,
  fen: "start" as string,
  turn: null as "w" | "b" | null,
  moves: [] as string[],
  isSearching: false,
  gameOver: null as null | { outcome: string; fen?: string },

  setSearching: (v: boolean) => set({ isSearching: v }),

  // called when match:started arrives
  setMatch: ({ roomId, color, opponent }: { roomId: string; color: "white" | "black"; opponent: any }) =>
    set({ roomId, color, opponent }),

  // called on game:update (initial state)
  setGameUpdate: ({ fen, turn, moves }: { fen: string; turn: "w" | "b"; moves: string[] }) =>
    set({ fen, turn, moves }),

  // apply a single move (game:moved)
  applyMove: ({ fen, move, turn }: { fen: string; move: string; turn: "w" | "b" }) =>
    set((s) => ({ fen, turn, moves: [...s.moves, move] })),

  setGameOver: (data: any) => set({ gameOver: data }),

  resetGame: () =>
    set({
      roomId: null,
      color: null,
      opponent: null,
      fen: "start",
      turn: null,
      moves: [],
      isSearching: false,
      gameOver: null,
    }),
}));
