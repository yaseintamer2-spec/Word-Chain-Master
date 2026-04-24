import { useState, useEffect, useCallback, useRef } from "react";
import { DICTIONARY_SET } from "../lib/dictionary";

const TURN_TIME_MS = 10000;
const AVOID_LETTERS = new Set(["q", "x", "z"]);

function getRandomLetter() {
  const letters = "abcdefghijklmnoprstuvwy";
  return letters[Math.floor(Math.random() * letters.length)];
}

export type GameMode = "solo" | "party";

export type PartyEntry = {
  id: string;
  name: string;
  hearts: number;
  alive: boolean;
};

export type GameSnapshot = {
  mode: GameMode;
  hearts: number;
  score: number;
  requiredLetter: string;
  playedWords: string[];
  timeLeft: number;
  maxTime: number;
  gameOver: boolean;
  invalidFlash: boolean;
  lastWord: string | null;
  longestWord: string;
  party: PartyEntry[];
  currentPartyIndex: number;
  winnerId: string | null;
  soloThreshold: number;
  soloWon: boolean;
};

type Options = {
  mode: GameMode;
  partyPlayers?: { id: string; name: string }[];
  initialHearts?: number;
  soloThreshold?: number;
  onPartyWin?: (winnerId: string) => void;
  onSoloWin?: () => void;
};

export function useWordChain(options: Options) {
  const {
    mode,
    partyPlayers = [],
    initialHearts = 3,
    soloThreshold = 15,
    onPartyWin,
    onSoloWin,
  } = options;

  const [hearts, setHearts] = useState(initialHearts);
  const [score, setScore] = useState(0);
  const [requiredLetter, setRequiredLetter] = useState(getRandomLetter());
  const [playedWords, setPlayedWords] = useState<string[]>([]);
  const [timeLeft, setTimeLeft] = useState(TURN_TIME_MS);
  const [gameOver, setGameOver] = useState(false);
  const [invalidFlash, setInvalidFlash] = useState(false);
  const [lastWord, setLastWord] = useState<string | null>(null);
  const [soloWon, setSoloWon] = useState(false);
  const [winnerId, setWinnerId] = useState<string | null>(null);

  const [party, setParty] = useState<PartyEntry[]>(() =>
    partyPlayers.map((p) => ({
      id: p.id,
      name: p.name,
      hearts: initialHearts,
      alive: true,
    })),
  );
  const [currentPartyIndex, setCurrentPartyIndex] = useState(0);

  const timerRef = useRef<number | null>(null);
  const lastTickRef = useRef<number | null>(null);
  const stateRef = useRef({ gameOver: false, mode });
  stateRef.current = { gameOver, mode };

  const longestWord = playedWords.reduce(
    (longest, current) => (current.length > longest.length ? current : longest),
    "",
  );

  const stopTimer = useCallback(() => {
    if (timerRef.current !== null) {
      cancelAnimationFrame(timerRef.current);
      timerRef.current = null;
    }
    lastTickRef.current = null;
  }, []);

  const handleTimeUpRef = useRef<() => void>(() => {});

  const startTimer = useCallback(() => {
    stopTimer();
    lastTickRef.current = performance.now();

    const tick = (now: number) => {
      if (stateRef.current.gameOver) return;
      const last = lastTickRef.current ?? now;
      const delta = now - last;
      lastTickRef.current = now;

      let timedOut = false;
      setTimeLeft((prev) => {
        const next = prev - delta;
        if (next <= 0) {
          timedOut = true;
          return 0;
        }
        return next;
      });

      if (timedOut) {
        handleTimeUpRef.current();
        return;
      }
      timerRef.current = requestAnimationFrame(tick);
    };

    timerRef.current = requestAnimationFrame(tick);
  }, [stopTimer]);

  const triggerInvalidFlash = () => {
    setInvalidFlash(true);
    setTimeout(() => setInvalidFlash(false), 500);
  };

  const pickNextLetter = (fromWord: string | null): string => {
    if (fromWord) {
      const last = fromWord[fromWord.length - 1];
      if (!AVOID_LETTERS.has(last)) return last;
    }
    return getRandomLetter();
  };

  const advanceSoloAfterMistake = (newHearts: number, currentLast: string | null) => {
    if (newHearts <= 0) {
      setGameOver(true);
      stopTimer();
      return;
    }
    setRequiredLetter(pickNextLetter(currentLast));
    setTimeLeft(TURN_TIME_MS);
    startTimer();
  };

  const advancePartyAfterMistake = (
    updatedParty: PartyEntry[],
    fromIndex: number,
    currentLast: string | null,
  ) => {
    const aliveCount = updatedParty.filter((p) => p.alive).length;
    if (aliveCount <= 1) {
      const winner = updatedParty.find((p) => p.alive) ?? null;
      setWinnerId(winner ? winner.id : null);
      setGameOver(true);
      stopTimer();
      if (winner && onPartyWin) onPartyWin(winner.id);
      return;
    }
    let nextIdx = (fromIndex + 1) % updatedParty.length;
    while (!updatedParty[nextIdx].alive) {
      nextIdx = (nextIdx + 1) % updatedParty.length;
    }
    setCurrentPartyIndex(nextIdx);
    setRequiredLetter(pickNextLetter(currentLast));
    setTimeLeft(TURN_TIME_MS);
    startTimer();
  };

  // Re-bind handleTimeUp every render so it sees latest state
  handleTimeUpRef.current = () => {
    if (stateRef.current.gameOver) return;
    triggerInvalidFlash();

    if (mode === "solo") {
      setHearts((prev) => {
        const next = prev - 1;
        advanceSoloAfterMistake(next, lastWord);
        return next;
      });
    } else {
      setParty((prev) => {
        const updated = prev.map((p, i) => {
          if (i !== currentPartyIndex) return p;
          const newHearts = p.hearts - 1;
          return {
            ...p,
            hearts: newHearts,
            alive: newHearts > 0,
          };
        });
        advancePartyAfterMistake(updated, currentPartyIndex, lastWord);
        return updated;
      });
    }
  };

  // Start the timer once on mount
  useEffect(() => {
    startTimer();
    return () => stopTimer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submitWord = (word: string): boolean => {
    if (gameOver) return false;

    const normalizedWord = word.trim().toLowerCase().replace(/[^a-z]/g, "");
    if (!normalizedWord) return false;

    const startsCorrectly = normalizedWord.startsWith(requiredLetter);
    const isInDictionary = DICTIONARY_SET.has(normalizedWord);
    const isAlreadyPlayed = playedWords.includes(normalizedWord);

    if (startsCorrectly && isInDictionary && !isAlreadyPlayed) {
      const nextScore = score + 1;
      setScore(nextScore);
      setPlayedWords((prev) => [normalizedWord, ...prev]);
      setLastWord(normalizedWord);
      const nextLetter = pickNextLetter(normalizedWord);
      setRequiredLetter(nextLetter);
      setTimeLeft(TURN_TIME_MS);

      if (mode === "solo") {
        if (!soloWon && nextScore >= soloThreshold) {
          setSoloWon(true);
          if (onSoloWin) onSoloWin();
        }
        startTimer();
      } else {
        // advance to next alive player
        const total = party.length;
        let nextIdx = (currentPartyIndex + 1) % total;
        while (!party[nextIdx].alive) {
          nextIdx = (nextIdx + 1) % total;
        }
        setCurrentPartyIndex(nextIdx);
        startTimer();
      }
      return true;
    }

    triggerInvalidFlash();

    if (mode === "solo") {
      setHearts((prev) => {
        const next = prev - 1;
        advanceSoloAfterMistake(next, lastWord);
        return next;
      });
    } else {
      setParty((prev) => {
        const updated = prev.map((p, i) => {
          if (i !== currentPartyIndex) return p;
          const newHearts = p.hearts - 1;
          return { ...p, hearts: newHearts, alive: newHearts > 0 };
        });
        advancePartyAfterMistake(updated, currentPartyIndex, lastWord);
        return updated;
      });
    }
    return false;
  };

  return {
    mode,
    hearts,
    score,
    requiredLetter,
    playedWords,
    timeLeft,
    maxTime: TURN_TIME_MS,
    gameOver,
    invalidFlash,
    lastWord,
    longestWord,
    party,
    currentPartyIndex,
    winnerId,
    soloThreshold,
    soloWon,
    submitWord,
  };
}
