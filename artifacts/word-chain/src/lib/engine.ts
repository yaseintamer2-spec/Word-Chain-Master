import wordsData from "../data/words.json";

const RAW_WORDS = wordsData as string[];

export const WORD_SET: Set<string> = new Set(RAW_WORDS);

const PREFIX_INDEX: Record<1 | 2 | 3, Map<string, string[]>> = {
  1: new Map(),
  2: new Map(),
  3: new Map(),
};

function buildPrefixIndex() {
  for (const word of RAW_WORDS) {
    for (const len of [1, 2, 3] as const) {
      if (word.length < len + 1) continue;
      const key = word.slice(0, len);
      const bucket = PREFIX_INDEX[len].get(key);
      if (bucket) bucket.push(word);
      else PREFIX_INDEX[len].set(key, [word]);
    }
  }
}
buildPrefixIndex();

export function isValidWord(raw: string): boolean {
  return WORD_SET.has(raw);
}

export function startsWithPrefix(word: string, prefix: string): boolean {
  return word.startsWith(prefix);
}

const MIN_CANDIDATES_FOR_LONG_PREFIX = 4;

/**
 * Given the previous word, pick the next required prefix.
 * Strategy: try last 3, then 2, then 1 letters of the previous word.
 * Pick the LONGEST suffix that has at least MIN_CANDIDATES_FOR_LONG_PREFIX
 * dictionary words starting with it (so the player has options).
 * Falls back to last single letter.
 */
export function pickNextPrefix(previousWord: string): string {
  const lower = previousWord.toLowerCase();
  for (const len of [3, 2] as const) {
    if (lower.length < len) continue;
    const candidate = lower.slice(-len);
    const bucket = PREFIX_INDEX[len].get(candidate);
    if (bucket && bucket.length >= MIN_CANDIDATES_FOR_LONG_PREFIX) {
      return candidate;
    }
  }
  return lower.slice(-1);
}

export function pickRandomStartingPrefix(): string {
  // Start the game with a single common letter (avoid prefixes with few words).
  const commonLetters = "abcdefghilmnoprstuw".split("");
  for (let attempts = 0; attempts < 20; attempts++) {
    const letter = commonLetters[Math.floor(Math.random() * commonLetters.length)];
    const bucket = PREFIX_INDEX[1].get(letter);
    if (bucket && bucket.length >= 50) return letter;
  }
  return "a";
}

/**
 * Get a hint word for the given prefix, excluding already-used words.
 * Prefers shorter, more common-feeling words.
 */
export function pickHintWord(prefix: string, excluded: Set<string>): string | null {
  const len = Math.min(prefix.length, 3) as 1 | 2 | 3;
  const bucket = PREFIX_INDEX[len].get(prefix.slice(0, len));
  if (!bucket || bucket.length === 0) return null;
  const candidates = bucket.filter((w) => !excluded.has(w) && w.length >= prefix.length + 2);
  if (candidates.length === 0) return null;
  // Prefer words 4-7 letters long for satisfying hints
  const pleasant = candidates.filter((w) => w.length >= 4 && w.length <= 7);
  const pool = pleasant.length > 0 ? pleasant : candidates;
  return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * Reveal letters of the hint word progressively.
 * step 0: only the required prefix shown, rest as underscores
 * each step reveals one more letter from left to right.
 */
export function renderHint(word: string, prefix: string, step: number): string {
  const reveal = Math.min(prefix.length + step, word.length);
  const out: string[] = [];
  for (let i = 0; i < word.length; i++) {
    if (i < reveal) out.push(word[i].toUpperCase());
    else out.push("_");
  }
  return out.join(" ");
}

export function getWordCount(): number {
  return RAW_WORDS.length;
}
