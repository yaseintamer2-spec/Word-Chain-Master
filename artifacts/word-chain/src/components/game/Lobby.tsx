import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, UserPlus, Users, Play, Settings, X, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Player } from "@/lib/players";

type Props = {
  me: Player;
  friends: Player[];
  onAddFriend: (name: string) => void;
  onRemoveFriend: (id: string) => void;
  onStartSolo: () => void;
  onStartParty: (selectedIds: string[]) => void;
  onOpenSettings: () => void;
};

export function Lobby({
  me,
  friends,
  onAddFriend,
  onRemoveFriend,
  onStartSolo,
  onStartParty,
  onOpenSettings,
}: Props) {
  const [newFriend, setNewFriend] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const sanitize = (v: string) =>
    v.toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 16);

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = sanitize(newFriend);
    if (!cleaned) return;
    onAddFriend(cleaned);
    setNewFriend("");
  };

  const partyReady = selected.size >= 1;

  return (
    <div className="min-h-[100dvh] w-full flex flex-col items-center bg-background text-foreground font-sans">
      <div className="w-full max-w-md flex flex-col flex-1 p-4 md:p-6 mx-auto">
        <header className="flex items-center justify-between pt-4 mb-8">
          <div>
            <div className="text-xs uppercase tracking-widest text-muted-foreground">
              welcome
            </div>
            <div className="text-2xl font-black lowercase">{me.name}</div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onOpenSettings}
            aria-label="settings"
            className="rounded-full"
          >
            <Settings className="w-5 h-5" />
          </Button>
        </header>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border rounded-3xl p-5 mb-6 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-muted-foreground text-xs uppercase tracking-widest">
              <Trophy className="w-3.5 h-3.5" /> your wins
            </div>
            <div className="text-3xl font-black tabular-nums text-primary">
              {me.wins}
            </div>
          </div>
        </motion.div>

        <section className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <Users className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-sm uppercase tracking-widest text-muted-foreground font-semibold">
              your party
            </h2>
          </div>

          <form onSubmit={handleAdd} className="flex gap-2 mb-3">
            <input
              type="text"
              value={newFriend}
              onChange={(e) => setNewFriend(sanitize(e.target.value))}
              placeholder="add a friend's name"
              className="flex-1 bg-card border rounded-xl px-4 py-3 text-sm font-medium lowercase focus:outline-none focus:ring-2 focus:ring-primary/30 placeholder:text-muted-foreground/50"
              autoComplete="off"
            />
            <Button
              type="submit"
              disabled={!newFriend.trim()}
              className="rounded-xl bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <UserPlus className="w-4 h-4" />
            </Button>
          </form>

          <div className="space-y-2">
            <AnimatePresence initial={false}>
              {friends.length === 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center text-sm text-muted-foreground/60 py-6 border border-dashed rounded-2xl"
                >
                  add friends to host a party
                </motion.div>
              )}
              {friends.map((f) => {
                const isSelected = selected.has(f.id);
                return (
                  <motion.div
                    key={f.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    layout
                    className={`flex items-center justify-between rounded-2xl border px-4 py-3 cursor-pointer transition-colors ${
                      isSelected
                        ? "bg-primary/10 border-primary"
                        : "bg-card hover:bg-muted/50"
                    }`}
                    onClick={() => toggle(f.id)}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-sm ${
                          isSelected
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-foreground"
                        }`}
                      >
                        {f.name.slice(0, 2)}
                      </div>
                      <div>
                        <div className="font-bold text-sm lowercase">{f.name}</div>
                        <div className="text-xs text-muted-foreground flex items-center gap-1">
                          <Crown className="w-3 h-3" /> {f.wins} wins
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelected((prev) => {
                          const n = new Set(prev);
                          n.delete(f.id);
                          return n;
                        });
                        onRemoveFriend(f.id);
                      }}
                      className="text-muted-foreground hover:text-destructive p-1"
                      aria-label={`remove ${f.name}`}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </section>

        <div className="mt-auto pt-6 space-y-3 pb-6">
          <Button
            onClick={() => onStartParty(Array.from(selected))}
            disabled={!partyReady}
            size="lg"
            className="w-full h-14 rounded-2xl text-base font-black bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40"
          >
            <Play className="w-5 h-5 mr-2" />
            host party {partyReady ? `(${selected.size + 1})` : ""}
          </Button>
          <Button
            onClick={onStartSolo}
            variant="outline"
            size="lg"
            className="w-full h-14 rounded-2xl text-base font-bold"
          >
            play solo
          </Button>
        </div>
      </div>
    </div>
  );
}
