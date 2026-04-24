import React, { useState, useEffect, useRef } from "react";
import {
  Heart,
  HeartCrack,
  Play,
  Trophy,
  Clock,
  ChevronRight,
  Lightbulb,
  ArrowLeft,
  Crown,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useWordChain, type GameMode } from "../../hooks/use-word-chain";
import { Button } from "@/components/ui/button";

type Props = {
  mode: GameMode;
  partyPlayers?: { id: string; name: string }[];
  onExit: () => void;
  onPartyWin?: (winnerId: string) => void;
  onSoloWin?: () => void;
  meName: string;
  userId?: string;
};

export function WordChainGame({
  mode,
  partyPlayers = [],
  onExit,
  onPartyWin,
  onSoloWin,
  meName,
  userId,
}: Props) {
  const game = useWordChain({
    mode,
    partyPlayers,
    onPartyWin,
    onSoloWin,
  });

  const {
    hearts,
    score,
    requiredPrefix,
    playedWords,
    timeLeft,
    maxTime,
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
  } = game;

  const [inputValue, setInputValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!gameOver && inputRef.current) inputRef.current.focus();
  }, [gameOver, requiredPrefix, currentPartyIndex]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    submitWord(inputValue);
    setInputValue("");
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleaned = e.target.value.toLowerCase().replace(/[^a-z]/g, "");
    setInputValue(cleaned);
  };

  const timePercentage = Math.max(0, Math.min(100, (timeLeft / maxTime) * 100));
  const isDangerTime = timeLeft < 3000;

  const currentPartyPlayer = mode === "party" ? party[currentPartyIndex] : null;
  const winner = mode === "party" ? party.find((p) => p.id === winnerId) : null;

  const heroDisplay = requiredPrefix.toUpperCase();
  const heroSizeClass =
    requiredPrefix.length >= 3
      ? "text-5xl"
      : requiredPrefix.length === 2
        ? "text-7xl"
        : "text-8xl";

  return (
    <div className="min-h-[100dvh] w-full flex flex-col items-center bg-background text-foreground overflow-hidden font-sans selection:bg-primary/30">
      <div className="fixed inset-0 pointer-events-none overflow-hidden opacity-[0.03] z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-secondary blur-[100px]" />
      </div>

      <div className="w-full max-w-md flex flex-col flex-1 relative z-10 p-4 md:p-6 mx-auto">
        {/* HEADER */}
        <header className="flex justify-between items-center w-full mb-4 pt-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={onExit}
            aria-label="back"
            className="rounded-full"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>

          {mode === "solo" ? (
            <div className="flex gap-1 items-center bg-card shadow-sm border px-3 py-2 rounded-full">
              {[1, 2, 3].map((i) => (
                <motion.div
                  key={`heart-${i}`}
                  animate={hearts === i && invalidFlash ? { scale: [1, 1.4, 1] } : { scale: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  {i <= hearts ? (
                    <Heart className="w-5 h-5 fill-destructive text-destructive" />
                  ) : (
                    <HeartCrack className="w-5 h-5 text-muted-foreground/30" />
                  )}
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-xs uppercase tracking-widest text-muted-foreground font-bold">
              party mode
            </div>
          )}

          <div className="bg-card shadow-sm border px-4 py-2 rounded-full flex items-center gap-2">
            <Trophy className="w-4 h-4 text-secondary" />
            <span className="font-bold text-lg font-mono tabular-nums">{score}</span>
          </div>
        </header>

        {/* PARTY PLAYER STRIP */}
        {mode === "party" && (
          <div className="flex gap-2 mb-4 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-hide">
            {party.map((p, i) => {
              const isCurrent = i === currentPartyIndex && !gameOver;
              return (
                <motion.div
                  key={p.id}
                  animate={{ scale: isCurrent ? 1.05 : 1 }}
                  className={`flex-shrink-0 flex items-center gap-2 rounded-2xl px-3 py-2 border transition-colors ${
                    isCurrent
                      ? "bg-primary text-primary-foreground border-primary shadow-md"
                      : p.alive
                        ? "bg-card border-border"
                        : "bg-muted/30 border-border/50 opacity-50"
                  }`}
                >
                  <div className="text-sm font-bold lowercase">{p.name}</div>
                  <div className="flex gap-0.5">
                    {Array.from({ length: 3 }).map((_, k) => (
                      <Heart
                        key={k}
                        className={`w-3 h-3 ${
                          k < p.hearts
                            ? isCurrent
                              ? "fill-primary-foreground text-primary-foreground"
                              : "fill-destructive text-destructive"
                            : "text-muted-foreground/30"
                        }`}
                      />
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* MAIN GAME AREA */}
        <main className="flex-1 flex flex-col items-center justify-center w-full gap-6">
          {/* Last Word Info */}
          <div className="h-8 flex items-center justify-center text-muted-foreground text-sm font-medium tracking-wide">
            <AnimatePresence mode="popLayout">
              {lastWord ? (
                <motion.div
                  key={lastWord + requiredPrefix}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="flex items-center gap-2 bg-card/50 px-3 py-1 rounded-full border shadow-2xs"
                >
                  <span className="lowercase">{lastWord}</span>
                  <ChevronRight className="w-3 h-3" />
                  <span className="text-foreground">
                    needs <strong className="lowercase text-primary">{requiredPrefix}</strong>
                  </span>
                </motion.div>
              ) : (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="uppercase tracking-widest text-xs"
                >
                  {mode === "party" && currentPartyPlayer
                    ? `${currentPartyPlayer.name}'s turn · first word`
                    : "first word"}
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          {mode === "party" && currentPartyPlayer && lastWord && (
            <div className="text-xs uppercase tracking-widest text-primary font-bold -mt-4">
              {currentPartyPlayer.name}'s turn
            </div>
          )}

          {/* Hero Prefix */}
          <motion.div
            className="relative flex items-center justify-center w-44 h-44"
            animate={invalidFlash ? { x: [-10, 10, -10, 10, 0] } : {}}
            transition={{ duration: 0.4 }}
          >
            <svg
              className="absolute inset-0 w-full h-full -rotate-90 drop-shadow-md"
              viewBox="0 0 100 100"
            >
              <circle
                cx="50"
                cy="50"
                r="46"
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                className="text-muted/30"
              />
              <motion.circle
                cx="50"
                cy="50"
                r="46"
                fill="none"
                stroke="currentColor"
                strokeWidth="6"
                strokeLinecap="round"
                className={isDangerTime ? "text-destructive" : "text-primary"}
                strokeDasharray="289.026"
                strokeDashoffset={289.026 - (289.026 * timePercentage) / 100}
                animate={{
                  strokeDashoffset: 289.026 - (289.026 * timePercentage) / 100,
                }}
                transition={{ ease: "linear", duration: 0.1 }}
              />
            </svg>

            <AnimatePresence mode="wait">
              <motion.div
                key={requiredPrefix}
                initial={{ scale: 0.5, opacity: 0, rotate: -10 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                exit={{ scale: 1.4, opacity: 0, filter: "blur(8px)" }}
                transition={{ type: "spring", bounce: 0.5 }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <span
                  className={`${heroSizeClass} font-black uppercase tracking-tighter ${
                    invalidFlash ? "text-destructive" : "text-foreground"
                  }`}
                >
                  {heroDisplay}
                </span>
              </motion.div>
            </AnimatePresence>

            <div className="absolute -bottom-4 bg-background border shadow-sm px-3 py-1 rounded-full flex items-center gap-1.5">
              <Clock
                className={`w-3 h-3 ${
                  isDangerTime ? "text-destructive animate-pulse" : "text-muted-foreground"
                }`}
              />
              <span
                className={`font-mono text-sm font-bold tabular-nums ${
                  isDangerTime ? "text-destructive" : "text-foreground"
                }`}
              >
                {(timeLeft / 1000).toFixed(1)}s
              </span>
            </div>
          </motion.div>

          <div className="text-center text-xs uppercase tracking-widest text-muted-foreground -mt-2">
            start your word with <strong className="text-foreground">{requiredPrefix}</strong>
          </div>

          {/* Hint Display */}
          <div className="h-7 flex items-center justify-center">
            <AnimatePresence>
              {hintDisplay && (
                <motion.div
                  key={hintDisplay}
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="font-mono text-sm font-bold tracking-[0.3em] text-secondary bg-secondary/10 px-3 py-1 rounded-full"
                >
                  {hintDisplay}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Input Form */}
          <form onSubmit={handleSubmit} className="w-full max-w-xs relative group">
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={handleChange}
              disabled={gameOver}
              placeholder={`type a word starting with ${requiredPrefix}...`}
              className={`w-full text-center text-2xl font-bold lowercase bg-card border-2 shadow-sm rounded-xl py-4 px-6 focus:outline-none focus:ring-4 focus:ring-primary/20 transition-all ${
                invalidFlash
                  ? "border-destructive text-destructive"
                  : "border-border text-foreground focus:border-primary"
              } placeholder:text-muted-foreground/40 placeholder:font-normal placeholder:text-base disabled:opacity-50`}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              inputMode="text"
            />
            <Button
              type="submit"
              disabled={gameOver || !inputValue.trim()}
              className="absolute right-2 top-1/2 -translate-y-1/2 h-10 w-10 p-0 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground disabled:opacity-0 transition-opacity"
            >
              <Play className="w-5 h-5 ml-0.5" />
            </Button>
          </form>

          {/* Hint Button */}
          <Button
            type="button"
            variant="outline"
            onClick={requestHint}
            disabled={gameOver || hintsRemaining <= 0 || !!hintDisplay}
            className="rounded-full h-10 px-5 font-bold text-sm"
          >
            <Lightbulb className="w-4 h-4 mr-2 text-secondary" />
            hint <span className="ml-2 tabular-nums opacity-60">{hintsRemaining}</span>
          </Button>
        </main>

        {/* Word History */}
        <div className="w-full mt-auto pt-6 pb-4">
          <div className="flex flex-wrap gap-2 justify-center max-h-24 overflow-y-auto p-2 scrollbar-hide mask-edges">
            {playedWords.length === 0 ? (
              <span className="text-muted-foreground/40 text-sm font-medium lowercase">
                your chain will appear here
              </span>
            ) : (
              <AnimatePresence>
                {playedWords.map((word, i) => (
                  <motion.span
                    key={`${word}-${i}`}
                    initial={{ opacity: 0, scale: 0.8, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    className="bg-card/80 border text-muted-foreground text-sm px-3 py-1 rounded-full shadow-2xs lowercase"
                  >
                    {word}
                  </motion.span>
                ))}
              </AnimatePresence>
            )}
          </div>
        </div>
      </div>

      {/* GAME OVER OVERLAY */}
      <AnimatePresence>
        {gameOver && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-card border shadow-2xl rounded-3xl w-full max-w-sm p-8 text-center relative overflow-hidden"
            >
              <div
                className={`absolute top-0 left-0 w-full h-2 ${
                  mode === "party" || soloWon ? "bg-primary" : "bg-destructive"
                }`}
              />

              <div
                className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 ${
                  mode === "party" || soloWon ? "bg-primary/10" : "bg-destructive/10"
                }`}
              >
                {mode === "party" || soloWon ? (
                  <Crown className="w-8 h-8 text-primary" />
                ) : (
                  <HeartCrack className="w-8 h-8 text-destructive" />
                )}
              </div>

              {mode === "party" && winner ? (
                <>
                  <h2 className="text-3xl font-black mb-2 lowercase">
                    {winner.name} wins!
                  </h2>
                  <p className="text-muted-foreground mb-8 lowercase">
                    +1 win added to their record
                  </p>
                </>
              ) : soloWon ? (
                <>
                  <h2 className="text-3xl font-black mb-2 lowercase">you win, {meName}!</h2>
                  <p className="text-muted-foreground mb-8 lowercase">
                    you cleared the threshold. +1 win recorded.
                  </p>
                </>
              ) : (
                <>
                  <h2 className="text-3xl font-black mb-2 lowercase">game over</h2>
                  <p className="text-muted-foreground mb-8 lowercase">
                    you ran out of hearts.
                  </p>
                </>
              )}

              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="bg-muted/50 rounded-2xl p-4 border border-border/50">
                  <div className="text-xs font-medium text-muted-foreground mb-1 uppercase tracking-wider">
                    score
                  </div>
                  <div className="text-4xl font-black text-primary">{score}</div>
                </div>
                <div className="bg-muted/50 rounded-2xl p-4 border border-border/50 flex flex-col justify-center">
                  <div className="text-xs font-medium text-muted-foreground mb-1 uppercase tracking-wider">
                    longest
                  </div>
                  <div className="text-lg font-bold text-foreground truncate px-2 lowercase">
                    {longestWord || "-"}
                  </div>
                </div>
              </div>

              <Button
                onClick={onExit}
                size="lg"
                className="w-full h-14 text-lg font-bold rounded-xl bg-foreground text-background hover:bg-foreground/90 shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5 active:translate-y-0 lowercase"
              >
                back to lobby
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .mask-edges {
          mask-image: linear-gradient(to bottom, transparent, black 10%, black 90%, transparent);
          -webkit-mask-image: linear-gradient(to bottom, transparent, black 10%, black 90%, transparent);
        }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
