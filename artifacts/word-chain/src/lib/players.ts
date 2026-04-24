export type Player = {
  id: string;
  name: string;
  wins: number;
};

const STORAGE_KEY = "word-chain:players";
const ME_KEY = "word-chain:me";

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

export function loadPlayers(): Player[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (p) =>
        p &&
        typeof p.id === "string" &&
        typeof p.name === "string" &&
        typeof p.wins === "number",
    );
  } catch {
    return [];
  }
}

export function savePlayers(players: Player[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(players));
}

export function loadMeId(): string | null {
  return localStorage.getItem(ME_KEY);
}

export function saveMeId(id: string | null) {
  if (id) localStorage.setItem(ME_KEY, id);
  else localStorage.removeItem(ME_KEY);
}

export function makePlayer(name: string): Player {
  return { id: uid(), name: name.trim(), wins: 0 };
}

/**
 * Generate a temporary guest name
 */
export function generateGuestName(): string {
  const guestId = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `Guest${guestId}`;
}
