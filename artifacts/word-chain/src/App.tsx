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
import { HomeScreen, LoginScreen, SignupScreen } from "@/components/auth";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import {
  loadMeId,
  loadPlayers,
  makePlayer,
  saveMeId,
  savePlayers,
  generateGuestName,
  type Player,
} from "@/lib/players";
import { updateUserStats } from "@/lib/supabase";

const queryClient = new QueryClient();

type Screen =
  | { kind: "home" }
  | { kind: "login" }
  | { kind: "signup" }
  | { kind: "lobby" }
  | { kind: "settings" }
  | { kind: "solo" }
  | { kind: "party"; partyIds: string[] };

function Home() {
  const { user, isGuest, loading } = useAuth();
  const [players, setPlayers] = useState<Player[]>(() => loadPlayers());
  const [meId, setMeId] = useState<string | null>(() => loadMeId());
  const [screen, setScreen] = useState<Screen>({ kind: "home" });
  const [isAuthenticating, setIsAuthenticating] = useState(loading);

  useEffect(() => {
    setIsAuthenticating(loading);
  }, [loading]);

  useEffect(() => savePlayers(players), [players]);
  useEffect(() => saveMeId(meId), [meId]);

  const me = meId ? players.find((p) => p.id === meId) ?? null : null;

  // Show loading state while auth is initializing
  if (isAuthenticating) {
    return (
      <div className="min-h-[100dvh] w-full flex items-center justify-center bg-gradient-to-br from-blue-500 to-blue-600">
        <div className="text-white text-center">
          <div className="animate-spin mb-4">
            <div className="w-12 h-12 border-4 border-blue-200 border-t-white rounded-full mx-auto" />
          </div>
          <p className="text-sm lowercase">loading</p>
        </div>
      </div>
    );
  }

  // Home screen - choose between guest and login
  if (screen.kind === "home") {
    return (
      <HomeScreen
        onPlayAsGuest={() => {
          const guestName = generateGuestName();
          const guestPlayer = makePlayer(guestName);
          setPlayers([guestPlayer]);
          setMeId(guestPlayer.id);
          setScreen({ kind: "lobby" });
        }}
        onLoginSignUp={() => setScreen({ kind: "login" })}
      />
    );
  }

  // Login screen
  if (screen.kind === "login") {
    return (
      <LoginScreen
        onBack={() => setScreen({ kind: "home" })}
        onSignUpClick={() => setScreen({ kind: "signup" })}
      />
    );
  }

  // Signup screen
  if (screen.kind === "signup") {
    return (
      <SignupScreen
        onBack={() => setScreen({ kind: "home" })}
        onLoginClick={() => setScreen({ kind: "login" })}
      />
    );
  }

  // If authenticated user, set up their player
  if (user && !me) {
    const authPlayer = makePlayer(user.username);
    authPlayer.id = user.id; // Use auth ID instead of random
    setPlayers([authPlayer]);
    setMeId(user.id);
    return null; // Will re-render with me set
  }

  // If user logged out, go back to home
  if (isGuest && !me) {
    setScreen({ kind: "home" });
    return null;
  }

  // First-run user setup (for backward compatibility with guest players)
  if (!me) {
    return (
      <UserSetup
        onCreate={(name) => {
          const player = makePlayer(name);
          setPlayers((prev) => [
            player,
            ...prev.filter((p) => p.name !== player.name),
          ]);
          setMeId(player.id);
        }}
      />
    );
  }

  const friends = players.filter((p) => p.id !== me.id);

  const updatePlayer = (id: string, patch: Partial<Player>) => {
    setPlayers((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...patch } : p))
    );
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
          setScreen({ kind: "home" });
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
        userId={user?.id}
        onExit={() => setScreen({ kind: "lobby" })}
        onSoloWin={async () => {
          const newWins = me.wins + 1;
          updatePlayer(me.id, { wins: newWins });

          // Update in database if authenticated
          if (user?.id) {
            try {
              await updateUserStats(
                user.id,
                user.wins,
                user.points + 10
              );
            } catch (err) {
              console.error("Error updating user stats:", err);
            }
          }
        }}
      />
    );
  }

  if (screen.kind === "party") {
    const partyPlayers = [
      me,
      ...screen.partyIds
        .map((id) => players.find((p) => p.id === id))
        .filter((p): p is Player => !!p),
    ].map((p) => ({ id: p.id, name: p.name }));

    return (
      <WordChainGame
        key={"party-" + screen.partyIds.join("-")}
        mode="party"
        meName={me.name}
        userId={user?.id}
        partyPlayers={partyPlayers}
        onExit={() => setScreen({ kind: "lobby" })}
        onPartyWin={(winnerId) => {
          const winner = players.find((p) => p.id === winnerId);
          if (winner) {
            updatePlayer(winnerId, { wins: winner.wins + 1 });

            // Update in database if the winner is authenticated
            if (user?.id && winnerId === user.id) {
              try {
                updateUserStats(
                  user.id,
                  user.wins + 1,
                  user.points + 20
                ).catch(console.error);
              } catch (err) {
                console.error("Error updating user stats:", err);
              }
            }
          }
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
        <AuthProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
