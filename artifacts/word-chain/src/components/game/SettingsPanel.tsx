import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, RotateCcw, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Player } from "@/lib/players";

type Props = {
  me: Player;
  onBack: () => void;
  onRename: (name: string) => void;
  onResetWins: () => void;
  onSwitchUser: () => void;
};

export function SettingsPanel({
  me,
  onBack,
  onRename,
  onResetWins,
  onSwitchUser,
}: Props) {
  const [name, setName] = useState(me.name);
  const sanitize = (v: string) =>
    v.toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 16);

  const dirty = name !== me.name && name.length > 0;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="min-h-[100dvh] w-full flex flex-col items-center bg-background text-foreground font-sans"
    >
      <div className="w-full max-w-md flex flex-col flex-1 p-4 md:p-6 mx-auto">
        <header className="flex items-center gap-3 pt-4 mb-8">
          <Button
            variant="ghost"
            size="icon"
            onClick={onBack}
            className="rounded-full"
            aria-label="back"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl font-black lowercase">settings</h1>
        </header>

        <section className="space-y-4">
          <div>
            <label className="text-xs uppercase tracking-widest text-muted-foreground font-semibold mb-2 block">
              your username
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(sanitize(e.target.value))}
                className="flex-1 bg-card border rounded-xl px-4 py-3 text-base font-bold lowercase focus:outline-none focus:ring-2 focus:ring-primary/30"
                autoComplete="off"
              />
              <Button
                onClick={() => dirty && onRename(name)}
                disabled={!dirty}
                className="rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40"
              >
                save
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              lowercase letters, numbers, _ and - only
            </p>
          </div>

          <div className="bg-card border rounded-2xl p-5">
            <div className="flex items-center justify-between mb-1">
              <div>
                <div className="font-bold text-sm lowercase">total wins</div>
                <div className="text-xs text-muted-foreground">
                  reset your win counter
                </div>
              </div>
              <div className="text-3xl font-black text-primary tabular-nums">
                {me.wins}
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={onResetWins}
              disabled={me.wins === 0}
              className="w-full mt-3 rounded-xl"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              reset wins
            </Button>
          </div>

          <div className="bg-card border rounded-2xl p-5">
            <div className="font-bold text-sm lowercase mb-1">switch user</div>
            <div className="text-xs text-muted-foreground mb-3">
              sign out and start as someone else
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={onSwitchUser}
              className="w-full rounded-xl"
            >
              <LogOut className="w-4 h-4 mr-2" />
              switch user
            </Button>
          </div>
        </section>

        <div className="mt-auto pt-8 pb-4 text-center text-xs text-muted-foreground/60 lowercase">
          word chain · v0.2
        </div>
      </div>
    </motion.div>
  );
}
