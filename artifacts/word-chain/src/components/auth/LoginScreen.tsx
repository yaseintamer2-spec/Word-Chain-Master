import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

type Props = {
  onBack: () => void;
  onSignUpClick: () => void;
};

export function LoginScreen({ onBack, onSignUpClick }: Props) {
  const { signIn, error } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!email || !password) {
      setLocalError("Please fill in all fields");
      return;
    }

    try {
      setIsLoading(true);
      await signIn(email, password);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Login failed";
      setLocalError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const displayError = localError || error?.message;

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
            login
          </h1>
          <p className="text-blue-100 text-sm lowercase">
            welcome back to the chain
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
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
              disabled={isLoading}
              className="w-full bg-white/10 border-2 border-white/20 rounded-2xl px-5 py-3 text-base font-semibold lowercase focus:outline-none focus:ring-4 focus:ring-white/20 focus:border-white placeholder:text-white/40 disabled:opacity-50"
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
              disabled={isLoading}
              className="w-full bg-white/10 border-2 border-white/20 rounded-2xl px-5 py-3 text-base font-semibold focus:outline-none focus:ring-4 focus:ring-white/20 focus:border-white placeholder:text-white/40 disabled:opacity-50"
            />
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
            disabled={isLoading || !email || !password}
            size="lg"
            className="w-full h-14 rounded-2xl text-base font-black bg-white text-blue-600 hover:bg-blue-50 disabled:opacity-40"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                logging in
              </>
            ) : (
              "login"
            )}
          </Button>
        </form>

        {/* Sign Up Link */}
        <div className="mt-6 text-center">
          <p className="text-sm text-blue-100">
            don't have an account?{" "}
            <button
              onClick={onSignUpClick}
              className="font-bold text-white hover:underline"
            >
              sign up
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
