import { useState, useEffect, useCallback, useRef } from "react";
import { DICTIONARY_SET } from "../lib/dictionary";

const INITIAL_HEARTS = 3;
const TURN_TIME_MS = 10000;
const AVOID_LETTERS = new Set(["q", "x", "z"]);

function getRandomLetter() {
  const letters = "abcdefghijklmnoprstuvwy";
  return letters[Math.floor(Math.random() * letters.length)];
}

export function useWordChain() {
  const [hearts, setHearts] = useState(INITIAL_HEARTS);
  const [score, setScore] = useState(0);
  const [requiredLetter, setRequiredLetter] = useState(getRandomLetter());
  const [playedWords, setPlayedWords] = useState<string[]>([]);
  const [timeLeft, setTimeLeft] = useState(TURN_TIME_MS);
  const [gameOver, setGameOver] = useState(false);
  const [invalidFlash, setInvalidFlash] = useState(false);
  const [lastWord, setLastWord] = useState<string | null>(null);

  const timerRef = useRef<number | null>(null);
  const lastTickRef = useRef<number | null>(null);

  const longestWord = playedWords.reduce((longest, current) => 
    current.length > longest.length ? current : longest
  , "");

  const startTimer = useCallback(() => {
    if (timerRef.current !== null) cancelAnimationFrame(timerRef.current);
    lastTickRef.current = performance.now();

    const tick = (now: number) => {
      if (!lastTickRef.current) lastTickRef.current = now;
      const delta = now - lastTickRef.current;
      lastTickRef.current = now;

      setTimeLeft((prev) => {
        const next = prev - delta;
        if (next <= 0) {
          handleTimeUp();
          return 0;
        }
        return next;
      });

      if (hearts > 0 && !gameOver) {
        timerRef.current = requestAnimationFrame(tick);
      }
    };

    timerRef.current = requestAnimationFrame(tick);
  }, [hearts, gameOver]);

  useEffect(() => {
    if (!gameOver && hearts > 0) {
      startTimer();
    }
    return () => {
      if (timerRef.current !== null) cancelAnimationFrame(timerRef.current);
    };
  }, [startTimer, gameOver, hearts]);

  const triggerInvalidFlash = () => {
    setInvalidFlash(true);
    setTimeout(() => setInvalidFlash(false), 500);
  };

  const handleTimeUp = () => {
    setHearts((prev) => {
      const next = prev - 1;
      if (next <= 0) {
        setGameOver(true);
        if (timerRef.current !== null) cancelAnimationFrame(timerRef.current);
      } else {
        // Pick new random letter if time is up to avoid getting stuck
        let nextLetter = getRandomLetter();
        if (lastWord) {
           nextLetter = lastWord[lastWord.length - 1];
           if (AVOID_LETTERS.has(nextLetter)) nextLetter = getRandomLetter();
        }
        setRequiredLetter(nextLetter);
        setTimeLeft(TURN_TIME_MS);
        startTimer();
      }
      return next;
    });
    triggerInvalidFlash();
  };

  const submitWord = (word: string) => {
    if (gameOver) return false;

    const normalizedWord = word.trim().toLowerCase();

    if (!normalizedWord) return false;

    // Validate
    const startsCorrectly = normalizedWord.startsWith(requiredLetter);
    const isInDictionary = DICTIONARY_SET.has(normalizedWord);
    const isAlreadyPlayed = playedWords.includes(normalizedWord);

    if (startsCorrectly && isInDictionary && !isAlreadyPlayed) {
      // Valid!
      setScore((s) => s + 1);
      setPlayedWords((prev) => [normalizedWord, ...prev]);
      setLastWord(normalizedWord);
      
      let nextLetter = normalizedWord[normalizedWord.length - 1];
      if (AVOID_LETTERS.has(nextLetter)) {
        nextLetter = getRandomLetter(); // Skip hard letters
      }
      setRequiredLetter(nextLetter);
      setTimeLeft(TURN_TIME_MS);
      startTimer();
      return true;
    } else {
      // Invalid!
      setHearts((prev) => {
        const next = prev - 1;
        if (next <= 0) {
          setGameOver(true);
          if (timerRef.current !== null) cancelAnimationFrame(timerRef.current);
        } else {
          setTimeLeft(TURN_TIME_MS);
          startTimer();
        }
        return next;
      });
      triggerInvalidFlash();
      return false;
    }
  };

  const resetGame = () => {
    setHearts(INITIAL_HEARTS);
    setScore(0);
    setRequiredLetter(getRandomLetter());
    setPlayedWords([]);
    setTimeLeft(TURN_TIME_MS);
    setGameOver(false);
    setLastWord(null);
    setInvalidFlash(false);
  };

  return {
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
    submitWord,
    resetGame,
  };
}
