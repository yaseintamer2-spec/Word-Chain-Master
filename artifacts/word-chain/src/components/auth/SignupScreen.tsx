import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2, Check, X } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { checkUsernameAvailability } from "@/lib/supabase";

type Step = "email-password" | "username";

type Props = {
  onBack: () => void;
  onLoginClick: () => void;
};

export function SignupScreen({ onBack, onLoginClick }: Props) {
  const { signUp, error } = useAuth();
  const [step, setStep] = useState<Step>("email-password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [usernameChecking, setUsernameChecking] = useState(false);
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  // Check username availability when it changes
  useEffect(() => {
    if (!username || username.length < 2) {
      setUsernameAvailable(null);
      return;
    }

    const checkUsername = async () => {
      try {
        setUsernameChecking(true);
        const available = await checkUsernameAvailability(username);
        setUsernameAvailable(available);
      } catch (err) {
        console.error("Error checking username:", err);
      } finally {
        setUsernameChecking(false);
      }
    };

    const timer = setTimeout(checkUsername, 500);
    return () => clearTimeout(timer);
  }, [username]);

  const sanitizeUsername = (v: string) =>
    v.toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 16);

  const handleEmailPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!email || !password) {
      setLocalError("Please fill in all fields");
      return;
    }

    if (password.length < 6) {
      setLocalError("Password must be at least 6 characters");
      return;
    }

    // Move to username step
    setStep("username");
  };

  const handleUsernameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!username || username.length < 2) {
      setLocalError("Username must be at least 2 characters");
      return;
    }

    if (!usernameAvailable) {
      setLocalError("Username is not available");
      return;
    }

    try {
      setIsLoading(true);
      await signUp(email, password, username);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Signup failed";
      setLocalError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const displayError = localError || error?.message;

  if (step === "email-password") {
    return (
      <div className="min-h-[100dvh] w-full flex flex-col items-center justify-center bg-gradient-to-br from-blue-500 to-blue-600 text-white font-sans p-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm"
        >
          {/* Header */}
          <button
            onClick={onBack}
            className="mb-6 flex items-center gap-2 text-blue-100 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="text-sm font-semibold">Back</span>
          </button>

          <div className="mb-8">
            <h1 className="text-4xl font-black lowercase tracking-tight mb-2">
              sign up
            </h1>
            <p className="text-blue-100 text-sm lowercase">
              create your account to start tracking progress
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleEmailPasswordSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label className="text-xs uppercase tracking-widest text-blue-100 font-semibold mb-2 block">
                email
              </label>
              <input
                autoFocus
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="w-full bg-white/10 border-2 border-white/20 rounded-2xl px-5 py-3 text-base font-semibold lowercase focus:outline-none focus:ring-4 focus:ring-white/20 focus:border-white placeholder:text-white/40"
              />
            </div>

            {/* Password */}
            <div>
              <label className="text-xs uppercase tracking-widest text-blue-100 font-semibold mb-2 block">
                password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-white/10 border-2 border-white/20 rounded-2xl px-5 py-3 text-base font-semibold focus:outline-none focus:ring-4 focus:ring-white/20 focus:border-white placeholder:text-white/40"
              />
              <p className="text-xs text-blue-100 mt-1">min 6 characters</p>
            </div>

            {/* Error */}
            {displayError && (
              <div className="bg-red-500/20 border border-red-400/50 rounded-2xl px-4 py-3 text-sm text-red-100">
                {displayError}
              </div>
            )}

            {/* Submit */}
            <Button
              type="submit"
              disabled={!email || !password}
              size="lg"
              className="w-full h-14 rounded-2xl text-base font-black bg-white text-blue-600 hover:bg-blue-50 disabled:opacity-40"
            >
              next
            </Button>
          </form>

          {/* Login Link */}
          <div className="mt-6 text-center">
            <p className="text-sm text-blue-100">
              already have an account?{" "}
              <button
                onClick={onLoginClick}
                className="font-bold text-white hover:underline"
              >
                login
              </button>
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] w-full flex flex-col items-center justify-center bg-gradient-to-br from-blue-500 to-blue-600 text-white font-sans p-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm"
      >
        {/* Header */}
        <button
          onClick={() => setStep("email-password")}
          className="mb-6 flex items-center gap-2 text-blue-100 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="text-sm font-semibold">Back</span>
        </button>

        <div className="mb-8">
          <h1 className="text-4xl font-black lowercase tracking-tight mb-2">
            pick a username
          </h1>
          <p className="text-blue-100 text-sm lowercase">
            this is how others will know you
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleUsernameSubmit} className="space-y-4">
          {/* Username */}
          <div>
            <label className="text-xs uppercase tracking-widest text-blue-100 font-semibold mb-2 block">
              username
            </label>
            <div className="relative">
              <input
                autoFocus
                type="text"
                value={username}
                onChange={(e) => setUsername(sanitizeUsername(e.target.value))}
                placeholder="your_username"
                disabled={isLoading}
                className="w-full bg-white/10 border-2 border-white/20 rounded-2xl px-5 py-3 text-base font-semibold lowercase focus:outline-none focus:ring-4 focus:ring-white/20 focus:border-white placeholder:text-white/40 disabled:opacity-50 pr-12"
              />
              {username && (
                <div className="absolute right-4 top-1/2 -translate-y-1/2">
                  {usernameChecking ? (
                    <Loader2 className="w-5 h-5 animate-spin text-blue-100" />
                  ) : usernameAvailable ? (
                    <Check className="w-5 h-5 text-green-400" />
                  ) : (
                    <X className="w-5 h-5 text-red-400" />
                  )}
                </div>
              )}
            </div>
            <p className="text-xs text-blue-100 mt-2">
              lowercase letters, numbers, _ and - only
            </p>
          </div>

          {/* Error */}
          {displayError && (
            <div className="bg-red-500/20 border border-red-400/50 rounded-2xl px-4 py-3 text-sm text-red-100">
              {displayError}
            </div>
          )}

          {/* Submit */}
          <Button
            type="submit"
            disabled={isLoading || !username || !usernameAvailable}
            size="lg"
            className="w-full h-14 rounded-2xl text-base font-black bg-white text-blue-600 hover:bg-blue-50 disabled:opacity-40"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                creating account
              </>
            ) : (
              "create account"
            )}
          </Button>
        </form>
      </motion.div>
    </div>
  );
}
