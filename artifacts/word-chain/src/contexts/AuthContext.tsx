import { createContext, useContext, useEffect, useState } from "react";
import { Session, AuthError } from "@supabase/supabase-js";
import { supabase, getOrCreateUserProfile, getCurrentUserProfile, isSupabaseConfigured } from "@/lib/supabase";

export type User = {
  id: string;
  username: string;
  email: string;
  points: number;
  wins: number;
};

export type AuthContextType = {
  // Auth state
  session: Session | null;
  loading: boolean;
  error: AuthError | null;
  
  // User state
  user: User | null;
  userLoading: boolean;
  
  // Auth methods
  signUp: (email: string, password: string, username: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  
  // Guest mode
  isGuest: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<AuthError | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [userLoading, setUserLoading] = useState(false);
  const [isGuest, setIsGuest] = useState(true);

  // Initialize auth state
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // If Supabase is not configured, skip initialization and go straight to guest mode
        if (!isSupabaseConfigured) {
          setLoading(false);
          setIsGuest(true);
          return;
        }

        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) throw error;
        
        setSession(session);
        
        if (session?.user) {
          setIsGuest(false);
          await fetchUserProfile(session.user.id);
        }
      } catch (err) {
        console.error("Error initializing auth:", err);
        setIsGuest(true);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();

    // Subscribe to auth state changes only if Supabase is configured
    if (!isSupabaseConfigured) return;

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        
        if (session?.user) {
          setIsGuest(false);
          await fetchUserProfile(session.user.id);
        } else {
          setIsGuest(true);
          setUser(null);
        }
      }
    );

    return () => subscription?.unsubscribe();
  }, []);

  const fetchUserProfile = async (userId: string) => {
    try {
      setUserLoading(true);
      const profile = await getCurrentUserProfile(userId);
      
      if (profile && session?.user?.email) {
        setUser({
          id: profile.id,
          username: profile.username,
          email: session.user.email,
          points: profile.points,
          wins: profile.wins,
        });
      }
    } catch (err) {
      console.error("Error fetching user profile:", err);
    } finally {
      setUserLoading(false);
    }
  };

  const signUp = async (email: string, password: string, username: string) => {
    try {
      setError(null);
      
      // Sign up with Supabase Auth
      const { data: { user: authUser }, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
      });
      
      if (signUpError) throw signUpError;
      if (!authUser) throw new Error("Failed to create user");
      
      // Create user profile
      const profile = await getOrCreateUserProfile(authUser.id, username);
      
      if (profile && session?.user?.email) {
        setUser({
          id: profile.id,
          username: profile.username,
          email: session.user.email,
          points: profile.points,
          wins: profile.wins,
        });
      }
      
      setIsGuest(false);
    } catch (err) {
      const authError = err as AuthError;
      setError(authError);
      throw authError;
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      setError(null);
      
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      
      if (signInError) throw signInError;
      
      setIsGuest(false);
    } catch (err) {
      const authError = err as AuthError;
      setError(authError);
      throw authError;
    }
  };

  const signOut = async () => {
    try {
      setError(null);
      
      await supabase.auth.signOut();
      
      setSession(null);
      setUser(null);
      setIsGuest(true);
    } catch (err) {
      const authError = err as AuthError;
      setError(authError);
      throw authError;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        loading,
        error,
        user,
        userLoading,
        signUp,
        signIn,
        signOut,
        isGuest,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
