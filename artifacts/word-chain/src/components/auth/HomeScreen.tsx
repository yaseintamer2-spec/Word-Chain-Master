import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { LogIn, Play } from "lucide-react";

type Props = {
  onPlayAsGuest: () => void;
  onLoginSignUp: () => void;
};

export function HomeScreen({ onPlayAsGuest, onLoginSignUp }: Props) {
  return (
    <div className="min-h-[100dvh] w-full flex flex-col items-center justify-center bg-gradient-to-br from-blue-500 to-blue-600 text-white font-sans p-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm text-center"
      >
        {/* Logo/Title */}
        <div className="mb-16">
          <div className="text-xs uppercase tracking-[0.3em] text-blue-100 mb-3">
            welcome to
          </div>
          <h1 className="text-6xl font-black lowercase tracking-tight mb-3">
            word chain
          </h1>
          <p className="text-blue-100 text-sm lowercase leading-relaxed">
            keep the chain alive. don't break it.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Button
              onClick={onPlayAsGuest}
              size="lg"
              className="w-full h-14 rounded-2xl text-base font-black bg-white text-blue-600 hover:bg-blue-50"
            >
              <Play className="w-5 h-5 mr-2" />
              Play as Guest
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Button
              onClick={onLoginSignUp}
              variant="outline"
              size="lg"
              className="w-full h-14 rounded-2xl text-base font-black border-2 border-white text-white hover:bg-blue-500/20"
            >
              <LogIn className="w-5 h-5 mr-2" />
              Login / Sign Up
            </Button>
          </motion.div>
        </div>

        {/* Info Text */}
        <p className="text-xs text-blue-100 mt-10 leading-relaxed">
          play instantly as a guest or create an account to track your progress
        </p>
      </motion.div>
    </div>
  );
}
