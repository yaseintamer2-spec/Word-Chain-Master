import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

type Props = {
  onCreate: (name: string) => void;
};

export function UserSetup({ onCreate }: Props) {
  const [name, setName] = useState("");
  const sanitize = (v: string) =>
    v.toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 16);

  const valid = name.length >= 2;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    onCreate(name);
  };

  return (
    <div className="min-h-[100dvh] w-full flex flex-col items-center justify-center bg-background text-foreground font-sans p-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm"
      >
        <div className="text-center mb-10">
          <div className="text-xs uppercase tracking-[0.3em] text-muted-foreground mb-3">
            welcome to
          </div>
          <h1 className="text-5xl font-black lowercase tracking-tight">
            word chain
          </h1>
          <p className="text-muted-foreground mt-3 text-sm lowercase">
            keep the chain alive. don't break it.
          </p>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="text-xs uppercase tracking-widest text-muted-foreground font-semibold mb-2 block">
              pick a username
            </label>
            <input
              autoFocus
              type="text"
              value={name}
              onChange={(e) => setName(sanitize(e.target.value))}
              placeholder="your name"
              className="w-full bg-card border-2 rounded-2xl px-5 py-4 text-2xl font-bold lowercase text-center focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary placeholder:text-muted-foreground/40"
              autoComplete="off"
            />
            <p className="text-xs text-muted-foreground mt-2 text-center">
              lowercase letters, numbers, _ and -
            </p>
          </div>

          <Button
            type="submit"
            disabled={!valid}
            size="lg"
            className="w-full h-14 rounded-2xl text-base font-black bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40"
          >
            let's play
          </Button>
        </form>
      </motion.div>
    </div>
  );
}
