# Supabase Setup Guide

This guide walks you through setting up Supabase for the Word Chain game with authentication and user tracking.

## Step 1: Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign up/login
2. Click "New Project"
3. Fill in:
   - **Name**: `word-chain` (or your preferred name)
   - **Database Password**: Create a strong password
   - **Region**: Choose closest to you
4. Click "Create new project" and wait for it to initialize

## Step 2: Get Your API Keys

1. Go to **Settings** → **API** in your project
2. Copy:
   - `Project URL` (this is your VITE_SUPABASE_URL)
   - `anon public` key (this is your VITE_SUPABASE_ANON_KEY)
3. Create a `.env.local` file in `artifacts/word-chain/` with:
   ```
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   ```

## Step 3: Create the Users Table

1. In your Supabase project, go to **SQL Editor**
2. Click "New Query"
3. Paste this SQL and execute it:

```sql
-- Create users table
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  email TEXT NOT NULL,
  points INTEGER DEFAULT 0,
  wins INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create index for faster username lookups
CREATE INDEX idx_users_username ON users(username);

-- Enable RLS (Row Level Security)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Allow users to read all profiles (for leaderboards later)
CREATE POLICY "Users can read all profiles"
  ON users FOR SELECT
  USING (true);

-- Allow users to update only their own profile
CREATE POLICY "Users can update their own profile"
  ON users FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Allow authenticated users to insert their profile
CREATE POLICY "Users can create their profile"
  ON users FOR INSERT
  WITH CHECK (auth.uid() = id);
```

## Step 4: Enable Email Authentication

1. Go to **Authentication** → **Providers**
2. Find "Email" and make sure it's enabled
3. Go to **Auth** → **Policies**
4. Make sure "Email confirmations" is set appropriately (you can disable it for development)

## Step 5: Test the Setup

1. Install dependencies:
   ```bash
   cd artifacts/word-chain
   pnpm install
   ```

2. Start the development server:
   ```bash
   pnpm dev
   ```

3. Test the authentication flow:
   - Click "Login / Sign Up"
   - Create a test account with a username
   - Verify that the username uniqueness check works
   - Play the game and check that stats are saved

## Database Schema Overview

### users table
- `id` - User ID from Supabase Auth (UUID)
- `username` - Unique username chosen by user
- `email` - User's email (from auth)
- `points` - Total points from games (default: 0)
- `wins` - Total wins (default: 0)
- `created_at` - Account creation timestamp
- `updated_at` - Last profile update timestamp

## Features

✅ **Guest Mode**: Play without creating an account
✅ **Email + Password Auth**: Secure authentication via Supabase
✅ **Unique Usernames**: Real-time validation to ensure username uniqueness
✅ **User Stats**: Track wins and points for authenticated users
✅ **Temporary Guest Names**: Guests get `Guest<RANDOM>` names

## Next Steps (Future Features)

- Friend system
- Leaderboards
- Multiplayer tracking
- User profiles
- Game history

## Troubleshooting

### Username Check Not Working
- Make sure Supabase URL and keys are correct in `.env.local`
- Check browser console for errors
- Verify the `users` table exists and has data

### Can't Sign Up
- Check that email authentication is enabled
- Look for errors in the browser console
- Verify the SQL was executed correctly

### Points Not Saving
- Make sure you're logged in (not playing as guest)
- Check the browser console for fetch errors
- Verify RLS policies are set correctly on the users table

## Development Tips

- Use Supabase Studio to view and edit data directly
- Check the "Logs" section in Supabase for any errors
- Use the browser DevTools to inspect API requests
- Test both authenticated and guest modes
