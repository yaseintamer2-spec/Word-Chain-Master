import { useEffect, useState } from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { UserSetup } from "@/components/game/UserSetup";
import { Lobby } from "@/components/game/Lobby";
import { SettingsPanel } from "@/components/game/SettingsPanel";
import { WordChainGame } from "@/components/game/WordChainGame";
import {
  loadMeId,
  loadPlayers,
  makePlayer,
  saveMeId,
  savePlayers,
  type Player,
} from "@/lib/players";

const queryClient = new QueryClient();

type Screen =
  | { kind: "lobby" }
  | { kind: "settings" }
  | { kind: "solo" }
  | { kind: "party"; partyIds: string[] };

function Home() {
  const [players, setPlayers] = useState<Player[]>(() => loadPlayers());
  const [meId, setMeId] = useState<string | null>(() => loadMeId());
  const [screen, setScreen] = useState<Screen>({ kind: "lobby" });

  useEffect(() => savePlayers(players), [players]);
  useEffect(() => saveMeId(meId), [meId]);

  const me = meId ? players.find((p) => p.id === meId) ?? null : null;

  // First-run user setup
  if (!me) {
    return (
      <UserSetup
        onCreate={(name) => {
          const player = makePlayer(name);
          setPlayers((prev) => [player, ...prev.filter((p) => p.name !== player.name)]);
          setMeId(player.id);
        }}
      />
    );
  }

  const friends = players.filter((p) => p.id !== me.id);

  const updatePlayer = (id: string, patch: Partial<Player>) => {
    setPlayers((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const addFriend = (name: string) => {
    if (!name) return;
    if (players.some((p) => p.name === name)) return;
    setPlayers((prev) => [...prev, makePlayer(name)]);
  };

  const removeFriend = (id: string) => {
    setPlayers((prev) => prev.filter((p) => p.id !== id));
  };

  if (screen.kind === "settings") {
    return (
      <SettingsPanel
        me={me}
        onBack={() => setScreen({ kind: "lobby" })}
        onRename={(name) => {
          if (players.some((p) => p.id !== me.id && p.name === name)) return;
          updatePlayer(me.id, { name });
        }}
        onResetWins={() => updatePlayer(me.id, { wins: 0 })}
        onSwitchUser={() => {
          setMeId(null);
          setScreen({ kind: "lobby" });
        }}
      />
    );
  }

  if (screen.kind === "solo") {
    return (
      <WordChainGame
        key="solo"
        mode="solo"
        meName={me.name}
        onExit={() => setScreen({ kind: "lobby" })}
        onSoloWin={() => updatePlayer(me.id, { wins: me.wins + 1 })}
      />
    );
  }

  if (screen.kind === "party") {
    const partyPlayers = [me, ...screen.partyIds
      .map((id) => players.find((p) => p.id === id))
      .filter((p): p is Player => !!p)]
      .map((p) => ({ id: p.id, name: p.name }));

    return (
      <WordChainGame
        key={"party-" + screen.partyIds.join("-")}
        mode="party"
        meName={me.name}
        partyPlayers={partyPlayers}
        onExit={() => setScreen({ kind: "lobby" })}
        onPartyWin={(winnerId) => {
          const winner = players.find((p) => p.id === winnerId);
          if (winner) updatePlayer(winnerId, { wins: winner.wins + 1 });
        }}
      />
    );
  }

  return (
    <Lobby
      me={me}
      friends={friends}
      onAddFriend={addFriend}
      onRemoveFriend={removeFriend}
      onStartSolo={() => setScreen({ kind: "solo" })}
      onStartParty={(ids) => setScreen({ kind: "party", partyIds: ids })}
      onOpenSettings={() => setScreen({ kind: "settings" })}
    />
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
