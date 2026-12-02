import { migrate, type GameState } from "./game";

const SAVE_KEY = "sticks-to-stars-v001";

export function loadGame(): GameState | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    return s && s.r ? migrate(s) : null;
  } catch {
    return null;
  }
}

export function saveGame(s: GameState) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch { /* storage full or blocked: keep playing */ }
}
