import { createClient } from "@supabase/supabase-js";

// These are your Supabase public keys - safe to expose in the frontend
// Replace with your actual Supabase project URL and anon key
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || "";
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "";

// Use a dummy config if env vars are not set (will work in guest mode)
const isConfigured = !!SUPABASE_URL && !!SUPABASE_ANON_KEY;
const url = isConfigured ? SUPABASE_URL : "https://placeholder.supabase.co";
const key = isConfigured ? SUPABASE_ANON_KEY : "placeholder-key";

export const supabase = createClient(url, key);
export const isSupabaseConfigured = isConfigured;

/**
 * Check if a username is already taken
 */
export async function checkUsernameAvailability(username: string): Promise<boolean> {
  if (!username || username.length < 2) return false;
  
  // If Supabase is not configured, assume username is available
  if (!isSupabaseConfigured) return true;
  
  try {
    const { data, error } = await supabase
      .from("users")
      .select("id")
      .eq("username", username.toLowerCase())
      .single();
    
    // If we get an error with code PGRST116, it means no rows were found (good!)
    if (error?.code === "PGRST116") return true;
    
    // If no error, username exists
    if (!error && data) return false;
    
    return true;
  } catch (err) {
    console.error("Error checking username:", err);
    return false;
  }
}

/**
 * Get or create user profile with username
 */
export async function getOrCreateUserProfile(userId: string, username?: string) {
  try {
    const { data: existing } = await supabase
      .from("users")
      .select("*")
      .eq("id", userId)
      .single();
    
    if (existing) return existing;
    
    if (!username) {
      throw new Error("Username required for new user");
    }
    
    const { data: newUser, error } = await supabase
      .from("users")
      .insert({
        id: userId,
        username: username.toLowerCase(),
        points: 0,
        wins: 0,
      })
      .select()
      .single();
    
    if (error) throw error;
    return newUser;
  } catch (err) {
    console.error("Error managing user profile:", err);
    throw err;
  }
}

/**
 * Update user stats
 */
export async function updateUserStats(userId: string, wins: number, points: number) {
  try {
    const { data, error } = await supabase
      .from("users")
      .update({ wins, points })
      .eq("id", userId)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  } catch (err) {
    console.error("Error updating user stats:", err);
    throw err;
  }
}

/**
 * Get current user profile
 */
export async function getCurrentUserProfile(userId: string) {
  try {
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("id", userId)
      .single();
    
    if (error?.code === "PGRST116") return null;
    if (error) throw error;
    
    return data;
  } catch (err) {
    console.error("Error fetching user profile:", err);
    return null;
  }
}
