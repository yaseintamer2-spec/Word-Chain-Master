# Getting Started Checklist

Print this out and check off each step as you complete it!

## Pre-Setup (Before You Start)
- [ ] You have a code editor open (VS Code recommended)
- [ ] You have terminal/command line access
- [ ] You have a web browser
- [ ] You have a Supabase account (or can create one free at supabase.com)

## Step 1: Install Dependencies
**Time: 2 minutes**

- [ ] Open terminal
- [ ] Navigate to project: `cd artifacts/word-chain`
- [ ] Run: `pnpm install`
- [ ] Wait for installation to complete
- [ ] Check: No major errors in output

```bash
# Commands to run:
cd artifacts/word-chain
pnpm install
```

**Notes:** 
- If you get permission errors, try `sudo pnpm install`
- If pnpm not found, try `npm install -g pnpm` first

## Step 2: Create Supabase Project
**Time: 5 minutes**

- [ ] Go to https://supabase.com
- [ ] Sign up or log in
- [ ] Click "New Project"
- [ ] Fill in project details:
  - [ ] Name: `word-chain`
  - [ ] Password: (create strong one)
  - [ ] Region: (choose nearest you)
- [ ] Click "Create new project"
- [ ] Wait for project initialization (2-3 minutes)
- [ ] See "Project Ready" message

## Step 3: Get Supabase Keys
**Time: 2 minutes**

- [ ] In Supabase dashboard, go to Settings
- [ ] Click "API" in left menu
- [ ] Copy: `Project URL`
  - Looks like: `https://xxxxx.supabase.co`
- [ ] Copy: `anon public` key
  - Long string of letters/numbers
- [ ] Save these somewhere safe

**⚠️ Important:** Keep these secret! Don't commit to git.

## Step 4: Create Environment File
**Time: 2 minutes**

- [ ] In your editor, open the `artifacts/word-chain` folder
- [ ] Create new file: `.env.local`
- [ ] Paste this into the file:
  ```
  VITE_SUPABASE_URL=https://your-project.supabase.co
  VITE_SUPABASE_ANON_KEY=your-anon-key-here
  ```
- [ ] Replace the values with YOUR keys from Step 3
- [ ] Save file
- [ ] Do NOT commit to git (should be in .gitignore)

**⚠️ Important:** 
- File name MUST be exactly `.env.local`
- Put it in `artifacts/word-chain/` (not root)
- Not `.env` or `.env.local.example`

## Step 5: Setup Supabase Database
**Time: 5 minutes**

- [ ] In Supabase dashboard, go to "SQL Editor"
- [ ] Click "New Query"
- [ ] Copy this SQL code (from SUPABASE_SETUP.md):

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

- [ ] Paste into Supabase SQL editor
- [ ] Click "Run" (arrow button)
- [ ] Wait for success message
- [ ] See "users" table in left sidebar

**Troubleshooting:**
- Red error? Check syntax carefully
- Look at error message for clues
- Try one statement at a time

## Step 6: Start Development Server
**Time: 1 minute**

- [ ] In terminal, make sure you're in `artifacts/word-chain`
- [ ] Run: `pnpm dev`
- [ ] Look for: "Local: http://localhost:5173"
- [ ] Open that URL in browser

```bash
# If you closed the terminal:
cd artifacts/word-chain
pnpm dev
```

**Troubleshooting:**
- Port 5173 already in use? Try `pnpm dev -- --port 5174`
- Build errors? Make sure .env.local exists
- Module not found? Run `pnpm install` again

## Step 7: Test Guest Mode
**Time: 2 minutes**

- [ ] See blue home screen
- [ ] Click "Play as Guest"
- [ ] See random name (like "Guest1A2B3C")
- [ ] Click lobby button
- [ ] See lobby with your guest name
- [ ] Play a quick game

**If you see errors:**
- Check browser console (F12) for messages
- Make sure .env.local exists
- Try refreshing the page

## Step 8: Test Signup
**Time: 3 minutes**

- [ ] Click settings (gear icon)
- [ ] Click "Switch User"
- [ ] See home screen again
- [ ] Click "Login / Sign Up"
- [ ] Click "Sign Up"
- [ ] Fill in:
  - [ ] Email: (use test@example.com)
  - [ ] Password: (use 123456 or something)
  - [ ] Click "Next"
- [ ] Pick a username:
  - [ ] Type in username field
  - [ ] Wait 1 second
  - [ ] See green ✓ when available
  - [ ] See red ✗ if taken
- [ ] Click "Create Account"
- [ ] See success and go to lobby

**Troubleshooting:**
- "Invalid email format"? Use real-looking email
- "Password too short"? Needs 6+ characters
- Username not checking? Check browser console
- Auth error? Check Supabase email is enabled

## Step 9: Test Login
**Time: 2 minutes**

- [ ] Click settings (gear icon)
- [ ] Click "Logout" or "Switch User"
- [ ] See home screen
- [ ] Click "Login / Sign Up"
- [ ] Stay on "Login" tab
- [ ] Enter same email & password from Step 8
- [ ] Click "Login"
- [ ] See "Welcome username" in lobby

**Troubleshooting:**
- "Invalid credentials"? Check email/password
- Not recognizing account? Wait 2 seconds after signup
- Still on login screen? Check browser console

## Step 10: Test Stats Tracking
**Time: 3 minutes**

- [ ] Make sure you're logged in (not guest)
- [ ] Play a game (Solo mode)
- [ ] Try to win
- [ ] Notice stats update locally
- [ ] Go to Supabase dashboard
- [ ] Go to "users" table
- [ ] See your row with updated wins
- [ ] Done! ✅

**Verification:**
- [ ] Stats show in local lobby
- [ ] Stats show in Supabase dashboard
- [ ] Wins updated correctly
- [ ] Points updated correctly

## Verification Checklist

Do these quick tests:

- [ ] **Guest Mode Works**
  - Random name assigned
  - Can play immediately
  - No data saved after refresh

- [ ] **Signup Works**
  - Can create account
  - Username validation works real-time
  - Account appears in Supabase Auth

- [ ] **Login Works**
  - Can sign in with credentials
  - Session persists on refresh
  - User profile loads

- [ ] **Stats Tracking Works**
  - Wins increment when authenticated
  - Stats appear in Supabase dashboard
  - Stats persist after refresh

- [ ] **Error Handling Works**
  - Invalid email shows error
  - Wrong password shows error
  - Network errors show message

- [ ] **UI Looks Good**
  - Blue theme visible
  - Mobile-friendly on phone
  - Buttons responsive
  - No console errors

## Common Issues & Fixes

### Issue: `.env.local` not being read
**Solution:**
- Make sure file is in `artifacts/word-chain/`
- Name must be exactly `.env.local`
- Restart dev server: Ctrl+C then `pnpm dev`

### Issue: "Module not found @supabase"
**Solution:**
- Run `pnpm install` again
- Check package.json has supabase in dependencies
- Delete node_modules and lock file, reinstall

### Issue: "Cannot find auth session"
**Solution:**
- Check .env.local has correct keys
- Verify Supabase project still exists
- Check keys haven't expired

### Issue: Username check not working
**Solution:**
- Check Supabase connection in DevTools
- Make sure users table exists
- Verify RLS policies are set
- Check browser console for fetch errors

### Issue: Can't create account
**Solution:**
- Email must be valid format
- Password must be 6+ characters
- Username must be 2+ characters
- Check email isn't already used

### Issue: Stats not saving
**Solution:**
- Verify you're logged in (not guest)
- Check Supabase Auth shows your user
- Look in Supabase users table
- Check browser console for errors

## Next Steps After Setup

1. **Read Documentation**
   - [ ] Read QUICK_START.md
   - [ ] Read AUTH_SYSTEM.md for deep dive
   - [ ] Check API_REFERENCE.md for code examples

2. **Explore Codebase**
   - [ ] Look at src/contexts/AuthContext.tsx
   - [ ] Check src/components/auth/
   - [ ] Review src/lib/supabase.ts

3. **Customize (Optional)**
   - [ ] Change colors/theme
   - [ ] Modify UI text
   - [ ] Add new features

4. **Deploy (Eventually)**
   - [ ] Set up hosting
   - [ ] Configure environment variables
   - [ ] Deploy to production

## Troubleshooting Guide Links

For more help, see:
- **QUICK_START.md** - Quick reference
- **SUPABASE_SETUP.md** - Database help
- **AUTH_SYSTEM.md** - System documentation
- **API_REFERENCE.md** - Code examples
- **ARCHITECTURE.md** - Design details
- **VISUAL_DIAGRAMS.md** - Flow diagrams

## Need Help?

1. **Check the console**
   - Open DevTools: F12
   - Look at Console tab
   - Red errors show what went wrong

2. **Check Supabase dashboard**
   - Look in Auth section
   - Check SQL Editor logs
   - Browse users table

3. **Review documentation**
   - All files are in the root directory
   - They're comprehensive!
   - Search for your specific issue

4. **Verify setup**
   - Is .env.local in right place?
   - Do Supabase keys exist?
   - Did you run SQL in Supabase?

## Success Indicator ✅

You're done when:

- ✅ Home screen shows blue background
- ✅ Guest mode lets you play immediately
- ✅ Signup creates account with unique username
- ✅ Real-time username validation works
- ✅ Login works with email/password
- ✅ Stats save to Supabase when logged in
- ✅ No console errors
- ✅ UI is responsive on mobile

## Celebration! 🎉

You now have a fully functional authentication system for your Word Chain game!

Next: Read AUTH_SYSTEM.md to understand how to use it in your code!

---

**Time to complete:** ~30 minutes total (most is waiting for Supabase initialization)

**Estimated active work:** ~15 minutes

Good luck! 🚀
