# Quick Start: Word Chain Authentication System

## ⚡ 5-Minute Setup

### 1. Install Supabase Dependency
```bash
cd artifacts/word-chain
pnpm install
```

### 2. Create Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Click "New Project"
3. Name it "word-chain"
4. Create and wait ~2 minutes for setup

### 3. Get Your API Keys
Go to **Settings → API** and copy:
- `Project URL` 
- `anon public` key

### 4. Create `.env.local`
In `artifacts/word-chain/` create `.env.local`:
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 5. Setup Database
In Supabase **SQL Editor**, run this:

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  email TEXT NOT NULL,
  points INTEGER DEFAULT 0,
  wins INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_users_username ON users(username);

ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read all profiles"
  ON users FOR SELECT USING (true);

CREATE POLICY "Users can update their own profile"
  ON users FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can create their profile"
  ON users FOR INSERT
  WITH CHECK (auth.uid() = id);
```

### 6. Start the App
```bash
pnpm dev
```

Open http://localhost:5173 and test:
- ✅ Click "Play as Guest"
- ✅ Click "Login / Sign Up" → Create account
- ✅ Play game and verify stats save

## 🎮 What's New

### Home Screen
- **Play as Guest** - Instant play with temporary name
- **Login / Sign Up** - Create account for progress tracking

### Signup Flow
- Email + Password
- Real-time username validation
- Check username availability as you type

### Login Flow
- Email + Password
- Saves session locally

### Stats Tracking
- Wins per user
- Points per user
- Auto-saved to Supabase

## 📁 New Files

```
src/
├── contexts/
│   └── AuthContext.tsx         # Auth provider
├── lib/
│   └── supabase.ts             # Supabase client
└── components/auth/
    ├── HomeScreen.tsx          # Home screen
    ├── LoginScreen.tsx         # Login form
    ├── SignupScreen.tsx        # Signup form
    └── index.ts                # Exports

Root:
├── SUPABASE_SETUP.md           # Full setup guide
├── AUTH_SYSTEM.md              # Architecture docs
├── IMPLEMENTATION_CHECKLIST.md # What was done
└── .env.example                # Template

artifacts/word-chain/
└── .env.local                  # (you create this)
```

## 🔑 Key Changes

1. **App.tsx** - Now wraps with `AuthProvider`
2. **players.ts** - Added `generateGuestName()`
3. **package.json** - Added `@supabase/supabase-js`
4. **WordChainGame.tsx** - Added optional `userId` prop

## 🚀 Features

✅ Guest mode (no account needed)
✅ Email/password authentication
✅ Unique username system
✅ Real-time username validation
✅ Stats tracking (wins + points)
✅ Beautiful blue UI
✅ Mobile responsive
✅ Error handling

## 🐛 Troubleshooting

### "Module not found" errors
```bash
# Make sure you ran pnpm install
pnpm install

# Restart dev server
# Ctrl+C to stop, then:
pnpm dev
```

### ".env.local not loading"
- Create file in `artifacts/word-chain/.env.local`
- Not in root directory!
- File name must be exactly `.env.local`
- Restart dev server after creating

### "Supabase keys not working"
- Double-check keys from Settings → API
- Make sure no extra spaces
- URL should be `https://xxx.supabase.co`
- Try Supabase dashboard - verify project exists

### "Username check not working"
- Make sure `.env.local` has correct keys
- Check browser console for errors
- Verify `users` table was created
- Look for SQL errors in Supabase Studio

## 📚 Detailed Docs

- **Setup Guide**: `SUPABASE_SETUP.md`
- **Architecture**: `AUTH_SYSTEM.md`
- **What's Done**: `IMPLEMENTATION_CHECKLIST.md`

## 🎯 Next Steps (Optional)

After getting auth working:

1. **Friend System** - Add ability to add and play with friends
2. **Leaderboards** - Show top players
3. **Game History** - Track past games
4. **Profiles** - User profile pages
5. **OAuth** - Google/GitHub login

## 💡 Pro Tips

1. **Test Guest Mode First** - Works without Supabase setup
2. **Use Supabase Studio** - Browse/edit data directly
3. **Check Browser Console** - Detailed error messages
4. **Read Documentation** - See `AUTH_SYSTEM.md` for full API

## 🆘 Still Stuck?

1. Read `SUPABASE_SETUP.md` fully
2. Check browser console for errors
3. Verify `.env.local` exists and has keys
4. Check Supabase project is created
5. Make sure users table SQL ran successfully

---

**Questions?** Check the full documentation files included or reference the Supabase docs at https://supabase.com/docs
