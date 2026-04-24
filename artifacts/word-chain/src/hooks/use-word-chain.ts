import { useState, useEffect, useCallback, useRef } from "react";
import {
  WORD_SET,
  pickNextPrefix,
  pickRandomStartingPrefix,
  pickHintWord,
  renderHint,
} from "../lib/engine";

const TURN_TIME_MS = 10000;
const HINT_INTERVAL_MS = 1500;
const MAX_HINTS_PER_GAME = 3;

export type GameMode = "solo" | "party";

export type PartyEntry = {
  id: string;
  name: string;
  hearts: number;
  alive: boolean;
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
  const [requiredPrefix, setRequiredPrefix] = useState(pickRandomStartingPrefix());
  const [playedWords, setPlayedWords] = useState<string[]>([]);
  const [timeLeft, setTimeLeft] = useState(TURN_TIME_MS);
  const [gameOver, setGameOver] = useState(false);
  const [invalidFlash, setInvalidFlash] = useState(false);
  const [lastWord, setLastWord] = useState<string | null>(null);
  const [soloWon, setSoloWon] = useState(false);
  const [winnerId, setWinnerId] = useState<string | null>(null);

  const [hintsRemaining, setHintsRemaining] = useState(MAX_HINTS_PER_GAME);
  const [hintActive, setHintActive] = useState(false);
  const [hintWord, setHintWord] = useState<string | null>(null);
  const [hintStep, setHintStep] = useState(0);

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
  const hintIntervalRef = useRef<number | null>(null);
  const stateRef = useRef({ gameOver: false });
  stateRef.current = { gameOver };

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

  const stopHint = useCallback(() => {
    if (hintIntervalRef.current !== null) {
      window.clearInterval(hintIntervalRef.current);
      hintIntervalRef.current = null;
    }
    setHintActive(false);
    setHintWord(null);
    setHintStep(0);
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

  const advanceSoloAfterMistake = (newHearts: number, currentLast: string | null) => {
    if (newHearts <= 0) {
      setGameOver(true);
      stopTimer();
      stopHint();
      return;
    }
    setRequiredPrefix(currentLast ? pickNextPrefix(currentLast) : pickRandomStartingPrefix());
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
      stopHint();
      if (winner && onPartyWin) onPartyWin(winner.id);
      return;
    }
    let nextIdx = (fromIndex + 1) % updatedParty.length;
    while (!updatedParty[nextIdx].alive) {
      nextIdx = (nextIdx + 1) % updatedParty.length;
    }
    setCurrentPartyIndex(nextIdx);
    setRequiredPrefix(currentLast ? pickNextPrefix(currentLast) : pickRandomStartingPrefix());
    setTimeLeft(TURN_TIME_MS);
    startTimer();
  };

  handleTimeUpRef.current = () => {
    if (stateRef.current.gameOver) return;
    triggerInvalidFlash();
    stopHint();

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
  };

  useEffect(() => {
    startTimer();
    return () => {
      stopTimer();
      stopHint();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submitWord = (raw: string): boolean => {
    if (gameOver) return false;
    const word = raw.trim().toLowerCase().replace(/[^a-z]/g, "");
    if (!word) return false;

    const startsCorrectly = word.startsWith(requiredPrefix);
    const inDict = WORD_SET.has(word);
    const alreadyPlayed = playedWords.includes(word);

    if (startsCorrectly && inDict && !alreadyPlayed) {
      const nextScore = score + 1;
      setScore(nextScore);
      setPlayedWords((prev) => [word, ...prev]);
      setLastWord(word);
      setRequiredPrefix(pickNextPrefix(word));
      setTimeLeft(TURN_TIME_MS);
      stopHint();

      if (mode === "solo") {
        if (!soloWon && nextScore >= soloThreshold) {
          setSoloWon(true);
          if (onSoloWin) onSoloWin();
        }
        startTimer();
      } else {
        const total = party.length;
        let nextIdx = (currentPartyIndex + 1) % total;
        while (!party[nextIdx].alive) nextIdx = (nextIdx + 1) % total;
        setCurrentPartyIndex(nextIdx);
        startTimer();
      }
      return true;
    }

    triggerInvalidFlash();
    stopHint();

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

  const requestHint = () => {
    if (gameOver || hintsRemaining <= 0 || hintActive) return;
    const excluded = new Set(playedWords);
    const word = pickHintWord(requiredPrefix, excluded);
    if (!word) return;
    setHintsRemaining((n) => n - 1);
    setHintActive(true);
    setHintWord(word);
    setHintStep(0);

    if (hintIntervalRef.current !== null) {
      window.clearInterval(hintIntervalRef.current);
    }
    hintIntervalRef.current = window.setInterval(() => {
      setHintStep((step) => {
        const maxStep = Math.max(0, word.length - requiredPrefix.length - 1);
        if (step >= maxStep) {
          if (hintIntervalRef.current !== null) {
            window.clearInterval(hintIntervalRef.current);
            hintIntervalRef.current = null;
          }
          return step;
        }
        return step + 1;
      });
    }, HINT_INTERVAL_MS);
  };

  const hintDisplay =
    hintActive && hintWord ? renderHint(hintWord, requiredPrefix, hintStep) : null;

  return {
    mode,
    hearts,
    score,
    requiredPrefix,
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
    soloWon,
    submitWord,
    hintsRemaining,
    hintDisplay,
    requestHint,
  };
}
