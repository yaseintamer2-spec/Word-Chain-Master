# Word Chain Game - Authentication System

This document describes the new optional authentication system added to the Word Chain game.

## Overview

The game now supports two modes:

1. **Guest Mode** - Play immediately without creating an account
   - Get a temporary name like `Guest1A2B3C`
   - No progress is saved
   - Perfect for casual players

2. **Authenticated Mode** - Create an account for progress tracking
   - Email + password signup/login via Supabase
   - Unique username required
   - Wins and points are tracked and saved
   - Foundation for future features (friends, leaderboards, etc.)

## Architecture

### Auth Flow

```
App
├── AuthProvider (Supabase Auth Context)
│   ├── Session management
│   ├── User state
│   └── Auth methods (signUp, signIn, signOut)
│
├── HomeScreen
│   ├── "Play as Guest" → Guest Player Setup → Lobby
│   └── "Login / Sign Up" → Auth Screens → Lobby
│
├── Auth Screens
│   ├── LoginScreen (email + password)
│   ├── SignupScreen (email + password + username)
│   │   └── Real-time username uniqueness check
│   └── HomeScreen (initial choice)
│
└── Game
    ├── Tracks stats for authenticated users
    └── Guest play has no persistent progress
```

## Key Files

### Authentication

- **`src/contexts/AuthContext.tsx`** - Supabase auth provider and context
- **`src/lib/supabase.ts`** - Supabase client and database functions
- **`src/components/auth/HomeScreen.tsx`** - Home screen with guest/login options
- **`src/components/auth/LoginScreen.tsx`** - Login form
- **`src/components/auth/SignupScreen.tsx`** - Signup form with username selection

### Core (Modified)

- **`src/App.tsx`** - Integrated auth provider and new screen handling
- **`src/lib/players.ts`** - Added `generateGuestName()` function

## Usage

### For Users

1. **Play as Guest**
   - Click "Play as Guest" on the home screen
   - Get assigned a random temporary name
   - Play and enjoy!
   - Progress is not saved

2. **Create Account**
   - Click "Login / Sign Up"
   - Choose "Sign Up"
   - Enter email and password
   - Choose a unique username (validated in real-time)
   - Account is created automatically after confirmation
   - Stats are tracked from now on

3. **Login**
   - Click "Login / Sign Up"
   - Choose "Login"
   - Enter email and password
   - Logged in users see their stats tracked

### For Developers

#### Setting Up

1. Create a Supabase project at [supabase.com](https://supabase.com)
2. Get your project URL and anon key
3. Create `.env.local` in `artifacts/word-chain/`:
   ```
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   ```
4. Run the SQL setup (see SUPABASE_SETUP.md)

#### Using the Auth Context

```typescript
import { useAuth } from "@/contexts/AuthContext";

function MyComponent() {
  const { user, isGuest, signIn, signOut } = useAuth();
  
  if (isGuest) {
    return <div>Playing as guest</div>;
  }
  
  return <div>Logged in as {user?.username}</div>;
}
```

#### Updating User Stats

```typescript
import { updateUserStats } from "@/lib/supabase";

// When a user wins
await updateUserStats(userId, newWins, newPoints);
```

#### Checking Username Availability

```typescript
import { checkUsernameAvailability } from "@/lib/supabase";

const available = await checkUsernameAvailability("myusername");
```

## Database Schema

### users table

```sql
id              UUID         -- User ID from auth
username        TEXT UNIQUE  -- Unique username
email           TEXT         -- User email
points          INTEGER      -- Total points
wins            INTEGER      -- Total wins
created_at      TIMESTAMP    -- Account creation
updated_at      TIMESTAMP    -- Last update
```

## Component Props

### HomeScreen

```typescript
type Props = {
  onPlayAsGuest: () => void;      // Guest play selected
  onLoginSignUp: () => void;       // Login/signup selected
};
```

### LoginScreen

```typescript
type Props = {
  onBack: () => void;              // Back to home
  onSignUpClick: () => void;       // Go to signup
};
```

### SignupScreen

```typescript
type Props = {
  onBack: () => void;              // Back to home
  onLoginClick: () => void;        // Go to login
};
```

## Auth Context API

```typescript
type AuthContextType = {
  // State
  session: Session | null;         // Supabase auth session
  loading: boolean;                // Auth initializing
  error: AuthError | null;         // Auth error
  user: User | null;               // User profile
  userLoading: boolean;            // User profile loading
  isGuest: boolean;                // Guest mode active
  
  // Methods
  signUp(email, password, username): Promise<void>;
  signIn(email, password): Promise<void>;
  signOut(): Promise<void>;
};
```

## Type Definitions

### User

```typescript
type User = {
  id: string;          // UUID from auth
  username: string;    // Unique username
  email: string;       // User email
  points: number;      // Total points
  wins: number;        // Total wins
};
```

## Features

✅ **Guest Mode** - No signup required for casual play
✅ **Email Auth** - Secure authentication via Supabase
✅ **Username System** - Unique, immutable username per account
✅ **Real-time Validation** - Check username availability as you type
✅ **Stats Tracking** - Track wins and points for authenticated users
✅ **Beautiful UI** - Blue gradient design matching the game aesthetic
✅ **Mobile-first** - Responsive design for all devices
✅ **Error Handling** - Clear error messages for auth issues

## Limitations & Notes

- **Guest usernames are temporary** - They're only valid for the current session
- **Usernames are immutable** - Cannot be changed after creation (for data integrity)
- **One username per account** - Each auth account can only have one username
- **Email verification** - Can be configured in Supabase auth settings
- **Real-time validation** - Username check has 500ms debounce to avoid spam requests

## Security Considerations

✅ Passwords stored securely in Supabase Auth
✅ RLS (Row Level Security) policies prevent unauthorized access
✅ ANON_KEY is safe to expose (doesn't allow mutations)
✅ User can only update their own profile
✅ Usernames are publicly readable (for leaderboards)
✅ Email confirmations can be enabled in Supabase settings

## Future Enhancements

- [ ] Friend system
- [ ] Leaderboards (top 100 players)
- [ ] Game history
- [ ] Player profiles
- [ ] OAuth login (Google, GitHub)
- [ ] Email verification
- [ ] Password reset
- [ ] Account deletion
- [ ] Username disputes resolution

## Testing

### Guest Mode
- [ ] Click "Play as Guest"
- [ ] Verify random name is assigned
- [ ] Play game, then refresh page
- [ ] Verify progress not saved

### Signup
- [ ] Click "Sign Up"
- [ ] Enter email and password
- [ ] Try username that exists (should show "not available")
- [ ] Enter unique username (should show checkmark)
- [ ] Click "Create Account"
- [ ] Verify account is created

### Login
- [ ] Click "Login"
- [ ] Enter wrong credentials (should error)
- [ ] Enter correct credentials
- [ ] Verify logged in successfully

### Stats Tracking
- [ ] Play a game as authenticated user
- [ ] Win the game
- [ ] Check in Supabase that wins incremented
- [ ] Check in Supabase that points updated

## Troubleshooting

### "Username not available" always shows
- Check Supabase connection in console
- Verify `.env.local` has correct keys
- Check browser DevTools for fetch errors

### Can't sign up
- Verify email is valid format
- Password must be 6+ characters
- Username must be 2+ characters
- Check for Supabase service errors

### Stats not saving
- Verify you're logged in (not guest)
- Check Supabase Auth shows your user
- Check RLS policies are correct on users table
- Look for errors in browser console

### Env variables not loading
- File must be named `.env.local` (not `.env`)
- Must be in `artifacts/word-chain/` directory
- Restart dev server after creating file
- Check that keys are not wrapped in extra quotes
