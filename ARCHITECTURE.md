# Architecture & Changes Summary

## System Overview

The Word Chain game now supports optional authentication with Supabase while maintaining full backward compatibility with guest mode.

## Data Flow

### Guest Mode Flow
```
User
  ↓
HomeScreen → "Play as Guest"
  ↓
Generate Random Guest Name (Guest1A2B3C)
  ↓
Create Local Player (no persistence)
  ↓
Lobby → Play Game
  ↓
Stats tracked locally only (not saved)
```

### Authenticated Mode Flow
```
User
  ↓
HomeScreen → "Login / Sign Up"
  ↓
LoginScreen or SignupScreen
  ↓
Supabase Auth (email + password)
  ↓
Username validation & profile creation
  ↓
Session stored in browser & Supabase
  ↓
Lobby → Play Game
  ↓
Stats saved to Supabase database
```

## Component Hierarchy

```
App
├── AuthProvider (Supabase context)
│   ├── Session management
│   ├── User profile fetching
│   └── Auth state
│
├── Home (main screen router)
│   ├── HomeScreen
│   │   ├── "Play as Guest" button
│   │   └── "Login / Sign Up" button
│   │
│   ├── LoginScreen
│   │   ├── Email input
│   │   ├── Password input
│   │   └── Login button
│   │
│   ├── SignupScreen (2 steps)
│   │   ├── Step 1: Email + Password
│   │   └── Step 2: Username selection
│   │       └── Real-time validation
│   │
│   ├── Lobby
│   │   ├── Player stats
│   │   ├── Friends list
│   │   └── Game mode selection
│   │
│   ├── WordChainGame (Solo/Party)
│   │   └── Tracks wins + points
│   │
│   └── SettingsPanel
│       ├── Rename user
│       ├── Reset wins
│       └── Switch user / Logout
```

## Database Schema

```sql
users table:
┌─────────────────────────────────────┐
│ Column      │ Type      │ Nullable │
├─────────────────────────────────────┤
│ id          │ UUID      │ NO       │ ← auth.users.id
│ username    │ TEXT      │ NO       │ ← UNIQUE
│ email       │ TEXT      │ NO       │
│ points      │ INTEGER   │ NO       │ ← default: 0
│ wins        │ INTEGER   │ NO       │ ← default: 0
│ created_at  │ TIMESTAMP │ NO       │ ← NOW()
│ updated_at  │ TIMESTAMP │ NO       │ ← NOW()
└─────────────────────────────────────┘

Indexes:
- PRIMARY KEY: id
- UNIQUE: username
- INDEX: username (for lookups)
```

## API/Function Reference

### Authentication Context
```typescript
// Provider
<AuthProvider>{children}</AuthProvider>

// Hook
const { user, session, isGuest, loading, signUp, signIn, signOut } = useAuth()

// Types
type User = {
  id: string          // UUID from auth
  username: string    // Unique username
  email: string       // Email address
  points: number      // Total points
  wins: number        // Total wins
}

type AuthContextType = {
  session: Session | null
  loading: boolean
  error: AuthError | null
  user: User | null
  userLoading: boolean
  signUp(email, password, username): Promise<void>
  signIn(email, password): Promise<void>
  signOut(): Promise<void>
  isGuest: boolean
}
```

### Supabase Functions
```typescript
// Check username availability
await checkUsernameAvailability(username: string): Promise<boolean>

// Get or create user profile
await getOrCreateUserProfile(userId: string, username?: string)

// Update user stats
await updateUserStats(userId: string, wins: number, points: number)

// Get current user profile
await getCurrentUserProfile(userId: string)
```

### Utilities
```typescript
// Generate random guest name
generateGuestName(): string  // Returns "Guest1A2B3C"

// Existing player functions still work
makePlayer(name: string): Player
loadPlayers(): Player[]
savePlayers(players: Player[]): void
loadMeId(): string | null
saveMeId(id: string | null): void
```

## State Management

### Auth State (in AuthContext)
```typescript
- session: Supabase session
- loading: Auth initialization
- user: User profile + stats
- userLoading: Profile fetch
- error: Auth errors
- isGuest: Mode indicator
```

### Game State (in Home component)
```typescript
- players: Local player list
- meId: Current player ID
- screen: Current view (home/login/signup/lobby/game)
```

### Local Storage
```typescript
// Existing (still used for backward compat)
"word-chain:players" → Player[]
"word-chain:me" → string (player ID)

// Not needed for auth:
// Session is managed by Supabase
// Profile is in Supabase database
```

## Screen Transitions

```
Home (start)
├─→ "Play as Guest"
│   └─→ Lobby (guest player)
│
└─→ "Login / Sign Up"
    ├─→ LoginScreen
    │   ├─→ Login success → Lobby (auth user)
    │   └─→ "Sign Up" → SignupScreen
    │
    └─→ SignupScreen
        ├─→ Email/Password step
        │   └─→ Username step
        ├─→ Signup success → Lobby (auth user)
        └─→ "Login" → LoginScreen
```

## Key Design Decisions

1. **Optional Auth** - Users choose to authenticate, no forced signup
2. **Guest-First** - Faster onboarding for casual players
3. **Immutable Usernames** - Prevents confusion and duplicate issues
4. **Real-time Validation** - Immediate feedback on username availability
5. **Modular Auth** - Separate auth logic from game logic
6. **Local Fallback** - Works without Supabase if env keys missing (guests only)

## File Structure

```
artifacts/word-chain/
├── src/
│   ├── App.tsx                          # Main app (modified)
│   ├── main.tsx                         # Entry point
│   │
│   ├── contexts/
│   │   └── AuthContext.tsx              # NEW: Auth provider
│   │
│   ├── lib/
│   │   ├── supabase.ts                  # NEW: Supabase client
│   │   ├── players.ts                   # Modified: added generateGuestName()
│   │   ├── dictionary.ts                # Existing
│   │   ├── engine.ts                    # Existing
│   │   └── utils.ts                     # Existing
│   │
│   ├── components/
│   │   ├── auth/                        # NEW: Auth screens
│   │   │   ├── HomeScreen.tsx
│   │   │   ├── LoginScreen.tsx
│   │   │   ├── SignupScreen.tsx
│   │   │   └── index.ts
│   │   │
│   │   ├── game/                        # Existing (updated WordChainGame)
│   │   │   ├── Lobby.tsx
│   │   │   ├── SettingsPanel.tsx
│   │   │   ├── UserSetup.tsx
│   │   │   ├── WordChainGame.tsx        # Modified: added userId prop
│   │   │   └── ...other components
│   │   │
│   │   ├── ui/                          # Existing Radix UI components
│   │   └── ...other components
│   │
│   ├── hooks/                           # Existing
│   ├── data/                            # Existing
│   └── pages/                           # Existing
│
├── package.json                         # Modified: added supabase dependency
├── .env.example                         # NEW: Environment template
├── .env.local                           # YOU CREATE THIS: Your Supabase keys
│
└── Documentation:
    ├── AUTH_SYSTEM.md                   # NEW: Full system docs
    ├── SUPABASE_SETUP.md                # NEW: Setup guide
    └── vite.config.ts                   # Existing
```

## Environment Variables

```bash
# .env.local (you create this)
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here

# These are public (safe to expose in frontend)
# They only allow SELECT/INSERT/UPDATE based on RLS policies
```

## Security Model

### Public Keys (safe to expose)
- `VITE_SUPABASE_URL` - Project URL
- `VITE_SUPABASE_ANON_KEY` - Anon key for frontend

### RLS Policies (control access)
- `SELECT` - Anyone can read all user profiles
- `UPDATE` - Users can only update their own profile
- `INSERT` - Users can only insert their own profile

### Auth
- Passwords stored securely in Supabase Auth
- Session tokens managed by Supabase
- No sensitive data in frontend localStorage

## Breaking Changes

**None!** The implementation is fully backward compatible:

- Guest mode works the same as before
- Local player system still works
- All existing game components unchanged
- Only additions to App.tsx wrapping with AuthProvider

## Migration Path (If Needed)

For users with existing guest players:

1. First time opening app:
   - See new HomeScreen
   - Can still play as guest
   - OR create account

2. After creating account:
   - New authenticated session
   - Can still see old guest players in local storage
   - Fresh start OR import old players

3. No data loss:
   - Old guest data in localStorage stays
   - New auth data in Supabase
   - Can coexist

## Performance Considerations

✅ **Optimized**
- Username check has 500ms debounce
- User profile fetched once on login
- Session cached in browser
- Local state for UI reactivity

✅ **No degradation**
- Auth initialization is async
- Loading screen shown during setup
- Game performance unaffected
- Stats update is non-blocking

## Browser Support

- Modern browsers (Chrome, Firefox, Safari, Edge)
- Mobile browsers supported
- localStorage required for session persistence
- Requires JavaScript enabled

## Testing Checklist

- [ ] Guest mode works
- [ ] Signup with unique username
- [ ] Username validation real-time
- [ ] Login with existing account
- [ ] Stats saved to database
- [ ] Logout returns to home
- [ ] Mobile responsive
- [ ] Error messages clear
- [ ] Performance acceptable
- [ ] No console errors

---

For more details, see:
- `AUTH_SYSTEM.md` - Full architecture documentation
- `SUPABASE_SETUP.md` - Setup and database guide
- `QUICK_START.md` - Quick setup instructions
