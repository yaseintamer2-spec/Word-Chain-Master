import React, { useState, useEffect, useRef } from "react";
import { Heart, HeartCrack, Play, Trophy, AlertCircle, Clock, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useWordChain } from "../../hooks/use-word-chain";
import { Button } from "@/components/ui/button";

export function WordChainGame() {
  const {
    hearts,
    score,
    requiredLetter,
    playedWords,
    timeLeft,
    maxTime,
    gameOver,
    invalidFlash,
    lastWord,
    longestWord,
    submitWord,
    resetGame,
  } = useWordChain();

  const [inputValue, setInputValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // Keep input focused
  useEffect(() => {
    if (!gameOver && inputRef.current) {
      inputRef.current.focus();
    }
  }, [gameOver, requiredLetter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    
    const success = submitWord(inputValue);
    if (success) {
      setInputValue("");
    } else {
      // Clear input on invalid to let them try again quickly
      setInputValue("");
    }
  };

  const timePercentage = Math.max(0, Math.min(100, (timeLeft / maxTime) * 100));
  
  // Danger zone (under 3 seconds)
  const isDangerTime = timeLeft < 3000;

  return (
    <div className="min-h-[100dvh] w-full flex flex-col items-center bg-background text-foreground overflow-hidden font-sans selection:bg-primary/30">
      
      {/* Background decoration */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden opacity-[0.03] z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-secondary blur-[100px]" />
      </div>

      <div className="w-full max-w-md flex flex-col flex-1 relative z-10 p-4 md:p-6 mx-auto">
        
        {/* HEADER */}
        <header className="flex justify-between items-center w-full mb-8 pt-4">
          <div className="flex gap-1 items-center bg-card shadow-sm border px-3 py-2 rounded-full">
            <AnimatePresence>
              {[1, 2, 3].map((i) => (
                <motion.div 
                  key={`heart-${i}`}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="relative"
                >
                  {i <= hearts ? (
                    <motion.div
                      initial={{ scale: 1 }}
                      animate={hearts === i && invalidFlash ? { scale: [1, 1.4, 1] } : { scale: 1 }}
                      transition={{ duration: 0.3 }}
                    >
                      <Heart className="w-5 h-5 fill-destructive text-destructive" />
                    </motion.div>
                  ) : (
                    <motion.div
                      initial={{ scale: 1.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                    >
                      <HeartCrack className="w-5 h-5 text-muted-foreground/30" />
                    </motion.div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          
          <div className="bg-card shadow-sm border px-4 py-2 rounded-full flex items-center gap-2">
            <Trophy className="w-4 h-4 text-secondary" />
            <span className="font-bold text-lg font-mono tabular-nums">{score}</span>
          </div>
        </header>

        {/* MAIN GAME AREA */}
        <main className="flex-1 flex flex-col items-center justify-center w-full gap-8">
          
          {/* Last Word Info */}
          <div className="h-8 flex items-center justify-center text-muted-foreground text-sm font-medium tracking-wide">
            <AnimatePresence mode="popLayout">
              {lastWord ? (
                <motion.div 
                  key={lastWord}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="flex items-center gap-2 bg-card/50 px-3 py-1 rounded-full border shadow-2xs"
                >
                  <span>{lastWord}</span>
                  <ChevronRight className="w-3 h-3" />
                  <span className="text-foreground">needs <strong className="uppercase text-primary">{requiredLetter}</strong></span>
                </motion.div>
              ) : (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="uppercase tracking-widest text-xs"
                >
                  First Word
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          {/* Hero Letter */}
          <motion.div 
            className="relative flex items-center justify-center w-40 h-40"
            animate={invalidFlash ? { x: [-10, 10, -10, 10, 0] } : {}}
            transition={{ duration: 0.4 }}
          >
            {/* Timer Ring */}
            <svg className="absolute inset-0 w-full h-full -rotate-90 drop-shadow-md" viewBox="0 0 100 100">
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
                  strokeDashoffset: 289.026 - (289.026 * timePercentage) / 100
                }}
                transition={{ ease: "linear", duration: 0.1 }}
              />
            </svg>

            <AnimatePresence mode="wait">
              <motion.div
                key={requiredLetter}
                initial={{ scale: 0.5, opacity: 0, rotate: -15 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                exit={{ scale: 1.5, opacity: 0, filter: "blur(10px)" }}
                transition={{ type: "spring", bounce: 0.5 }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <span className={`text-8xl font-black uppercase tracking-tighter ${invalidFlash ? 'text-destructive' : 'text-foreground'}`}>
                  {requiredLetter}
                </span>
              </motion.div>
            </AnimatePresence>

            {/* Numeric Timer */}
            <div className="absolute -bottom-4 bg-background border shadow-sm px-3 py-1 rounded-full flex items-center gap-1.5">
              <Clock className={`w-3 h-3 ${isDangerTime ? 'text-destructive animate-pulse' : 'text-muted-foreground'}`} />
              <span className={`font-mono text-sm font-bold tabular-nums ${isDangerTime ? 'text-destructive' : 'text-foreground'}`}>
                {(timeLeft / 1000).toFixed(1)}s
              </span>
            </div>
          </motion.div>

          {/* Input Form */}
          <form onSubmit={handleSubmit} className="w-full max-w-xs mt-8 relative group">
            <div className="absolute inset-0 bg-primary/5 rounded-2xl -m-2 opacity-0 group-focus-within:opacity-100 transition-opacity" />
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value.toLowerCase())}
              disabled={gameOver}
              placeholder={`Type a word starting with ${requiredLetter.toUpperCase()}...`}
              className={`w-full text-center text-2xl font-bold bg-card border-2 shadow-sm rounded-xl py-4 px-6 focus:outline-none focus:ring-4 focus:ring-primary/20 transition-all ${
                invalidFlash ? 'border-destructive text-destructive' : 'border-border text-foreground focus:border-primary'
              } placeholder:text-muted-foreground/40 placeholder:font-normal placeholder:text-base disabled:opacity-50`}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck="false"
            />
            <Button 
              type="submit" 
              disabled={gameOver || !inputValue.trim()}
              className="absolute right-2 top-1/2 -translate-y-1/2 h-10 w-10 p-0 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground disabled:opacity-0 transition-opacity"
            >
              <Play className="w-5 h-5 ml-0.5" />
            </Button>
          </form>

        </main>

        {/* Word History */}
        <div className="w-full mt-auto pt-8 pb-4">
          <div className="flex flex-wrap gap-2 justify-center max-h-32 overflow-y-auto p-2 scrollbar-hide mask-edges">
            <AnimatePresence>
              {playedWords.map((word, i) => (
                <motion.span
                  key={`${word}-${i}`}
                  initial={{ opacity: 0, scale: 0.8, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  className="bg-card/80 border text-muted-foreground text-sm px-3 py-1 rounded-full shadow-2xs"
                >
                  {word}
                </motion.span>
              ))}
              {playedWords.length === 0 && (
                <span className="text-muted-foreground/40 text-sm font-medium">Your chain will appear here</span>
              )}
            </AnimatePresence>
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
              <div className="absolute top-0 left-0 w-full h-2 bg-destructive" />
              
              <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <HeartCrack className="w-8 h-8 text-destructive" />
              </div>
              
              <h2 className="text-3xl font-black mb-2">Game Over!</h2>
              <p className="text-muted-foreground mb-8">You ran out of hearts.</p>

              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="bg-muted/50 rounded-2xl p-4 border border-border/50">
                  <div className="text-sm font-medium text-muted-foreground mb-1 uppercase tracking-wider">Score</div>
                  <div className="text-4xl font-black text-primary">{score}</div>
                </div>
                <div className="bg-muted/50 rounded-2xl p-4 border border-border/50 flex flex-col justify-center">
                  <div className="text-sm font-medium text-muted-foreground mb-1 uppercase tracking-wider">Longest</div>
                  <div className="text-lg font-bold text-foreground truncate px-2" title={longestWord || "-"}>
                    {longestWord || "-"}
                  </div>
                </div>
              </div>

              <Button 
                onClick={resetGame} 
                size="lg" 
                className="w-full h-14 text-lg font-bold rounded-xl bg-foreground text-background hover:bg-foreground/90 shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5 active:translate-y-0"
              >
                Play Again
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <style dangerouslySetInlineStyle={{ __html: `
        .mask-edges {
          mask-image: linear-gradient(to bottom, transparent, black 10%, black 90%, transparent);
          -webkit-mask-image: linear-gradient(to bottom, transparent, black 10%, black 90%, transparent);
        }
        .scrollbar-hide::-webkit-scrollbar {
            display: none;
        }
        .scrollbar-hide {
            -ms-overflow-style: none;
            scrollbar-width: none;
        }
      `}} />
    </div>
  );
}
