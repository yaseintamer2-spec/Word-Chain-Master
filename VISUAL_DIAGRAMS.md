# Visual System Diagrams

## User Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         WORD CHAIN GAME                                 │
│                                                                         │
│                        App Initialization                              │
│                              │                                          │
│                 ┌────────────┴────────────┐                            │
│                 │  AuthProvider Loads     │                            │
│                 │  Auth Session          │                            │
│                 └────────────┬────────────┘                            │
│                              │                                          │
│                    ┌─────────▼──────────┐                              │
│                    │  HomeScreen        │                              │
│                    │  ┌──────────────┐  │                              │
│                    │  │ Play as      │  │  ┌──────────────────────┐   │
│          ┌─────────┤─▶│ Guest        │  │  │ Login / Sign Up      │   │
│          │         │  │ (instant)    │  │  │ Button               │   │
│          │         │  └──────────────┘  │  └──────────────────────┘   │
│          │         │                    │           │                  │
│          │         └────────────────────┘           │                  │
│          │                                          │                  │
│          │                                          │                  │
│      ┌───▼────────────────┐        ┌────────────────▼─────────────┐  │
│      │ Guest Mode         │        │ Auth Screens                 │  │
│      │ ┌────────────────┐ │        │ ┌──────────────────────────┐ │  │
│      │ │ Generate Name: │ │        │ │ LoginScreen              │ │  │
│      │ │ Guest1A2B3C    │ │        │ │ ┌──────────────────────┐ │ │  │
│      │ │                │ │        │ │ │ Email                │ │ │  │
│      │ │ Create Local   │ │        │ │ │ Password             │ │ │  │
│      │ │ Player         │ │        │ │ │ Button: Login        │ │ │  │
│      │ │                │ │        │ │ │ OR Sign Up ▼          │ │ │  │
│      │ │ No Persistence │ │        │ │ └──────────────────────┘ │ │  │
│      │ └────────────────┘ │        │ │                          │ │  │
│      │         │          │        │ │ SignupScreen (2 Steps)   │ │  │
│      │         └─────┬────┘        │ │ ┌──────────────────────┐ │ │  │
│      └────────────┬──┘             │ │ │ Step 1:              │ │ │  │
│                   │                │ │ │ - Email              │ │ │  │
│                   │                │ │ │ - Password           │ │ │  │
│                   │                │ │ │ ▼                    │ │ │  │
│                   │                │ │ │ Step 2:              │ │ │  │
│                   │                │ │ │ - Username           │ │ │  │
│                   │                │ │ │ - Real-time check ✓/✗ │ │ │  │
│                   │                │ │ │ Button: Create       │ │ │  │
│                   │                │ │ └──────────────────────┘ │ │  │
│                   │                │ └──────────────────────────┘ │  │
│                   │                │           │                  │  │
│                   │                └─────┬─────┘                  │  │
│                   │                      │                        │  │
│      ┌────────────▼────────┐  ┌──────────▼──────────┐             │  │
│      │ Lobby (Guest)       │  │ Lobby (Authenticated)            │  │
│      │ ┌──────────────────┐│  │ ┌──────────────────┐  │           │  │
│      │ │ Name:            ││  │ │ Name:            │  │           │  │
│      │ │ Guest1A2B3C      ││  │ │ Username (real)  │  │           │  │
│      │ │                  ││  │ │                  │  │           │  │
│      │ │ Wins: 0          ││  │ │ Wins: [saved]    │  │           │  │
│      │ │ Stats: Local     ││  │ │ Points: [saved]  │  │           │  │
│      │ │                  ││  │ │ Stats: Supabase  │  │           │  │
│      │ │ Friends: Local   ││  │ │ Friends: [add]   │  │           │  │
│      │ └──────────────────┘│  │ └──────────────────┘  │           │  │
│      │         │           │  │         │            │           │  │
│      └─────────┼───────────┘  └─────────┼────────────┘            │  │
│              │                          │                         │  │
│   ┌──────────▼──────────┐   ┌──────────▼──────────┐                 │  │
│   │ Game (Solo/Party)   │   │ Game (Solo/Party)   │                 │  │
│   │ ┌────────────────┐  │   │ ┌────────────────┐  │                 │  │
│   │ │ Play           │  │   │ │ Play           │  │                 │  │
│   │ │ Win/Lose       │  │   │ │ Win/Lose       │  │                 │  │
│   │ │ Stats stored:  │  │   │ │ Stats saved to:│  │                 │  │
│   │ │ • Local only   │  │   │ │ • Local &      │  │                 │  │
│   │ │                │  │   │ │ • Supabase DB  │  │                 │  │
│   │ │ (Not persisted)│  │   │ │ (Persistent)   │  │                 │  │
│   │ └────────────────┘  │   │ └────────────────┘  │                 │  │
│   └──────────┬───────────┘   └──────────┬──────────┘                  │  │
│              │                          │                          │  │
│              └──────────────┬───────────┘                          │  │
│                             │                                     │  │
│              ┌──────────────▼────────────┐                        │  │
│              │ Back to Lobby             │                        │  │
│              │ (Stats preserved)         │                        │  │
│              └──────────────────────────┘                        │  │
│                                                                   │  │
└─────────────────────────────────────────────────────────────────────┘
```

## Component Architecture

```
┌────────────────────────────────────────────────────────┐
│                        App                             │
│                                                        │
│  ┌──────────────────────────────────────────────────┐ │
│  │          AuthProvider (Supabase Context)         │ │
│  │                                                   │ │
│  │  - Session: Supabase Auth Session                │ │
│  │  - User: { id, username, email, wins, points }  │ │
│  │  - Methods: signUp, signIn, signOut              │ │
│  │  - Loading: Auth initialization                  │ │
│  │                                                   │ │
│  │  ┌──────────────────────────────────────────────┐│ │
│  │  │           Router / Home Component            ││ │
│  │  │                                               ││ │
│  │  │  screen: "home" | "login" | "signup" | ... ││ │
│  │  │                                               ││ │
│  │  ├─ HomeScreen                                  ││ │
│  │  │  ├─ Play as Guest Button                    ││ │
│  │  │  └─ Login / Sign Up Button                  ││ │
│  │  │                                               ││ │
│  │  ├─ LoginScreen                                 ││ │
│  │  │  ├─ Email Input                              ││ │
│  │  │  ├─ Password Input                           ││ │
│  │  │  ├─ Login Button                             ││ │
│  │  │  └─ Link to Sign Up                          ││ │
│  │  │                                               ││ │
│  │  ├─ SignupScreen                                ││ │
│  │  │  ├─ Step 1: Email + Password                ││ │
│  │  │  ├─ Step 2: Username + Validation            ││ │
│  │  │  ├─ Create Account Button                    ││ │
│  │  │  └─ Link to Login                            ││ │
│  │  │                                               ││ │
│  │  ├─ Lobby                                       ││ │
│  │  │  ├─ Player Stats                             ││ │
│  │  │  ├─ Friends List                             ││ │
│  │  │  ├─ Game Mode Selection                      ││ │
│  │  │  └─ Settings Button                          ││ │
│  │  │                                               ││ │
│  │  ├─ WordChainGame                               ││ │
│  │  │  ├─ Solo Mode                                ││ │
│  │  │  ├─ Party Mode                               ││ │
│  │  │  └─ Stats Tracking                           ││ │
│  │  │                                               ││ │
│  │  ├─ SettingsPanel                               ││ │
│  │  │  ├─ Rename User                              ││ │
│  │  │  ├─ Reset Stats                              ││ │
│  │  │  └─ Logout / Switch User                     ││ │
│  │  │                                               ││ │
│  │  └─ UserSetup (backward compat)                 ││ │
│  │     └─ First-time guest setup                   ││ │
│  │                                                   ││ │
│  └──────────────────────────────────────────────────┘│ │
│                                                        │ │
└────────────────────────────────────────────────────────┘
```

## Data Flow Diagram

```
┌──────────────────────────────────────────────────────────────────────┐
│                         GUEST MODE DATA FLOW                          │
│                                                                       │
│  Browser    │  Local Storage    │    Supabase    │  Game State      │
│             │                   │                │                  │
│  User       │                   │                │                  │
│   │         │                   │                │                  │
│   ├─ Play   │                   │                │                  │
│   │ as      │                   │                │                  │
│   │ Guest   │                   │                │                  │
│   │         │                   │                │                  │
│   └────────▶│ Generate Random   │                │                  │
│             │ Name              │                │                  │
│             │ (Guest1A2B3C)     │                │                  │
│             │                   │                │                  │
│             │ Save Players[]    │                │                  │
│             │ Save MeId         │                │                  │
│             │                   │                │                  │
│             │                   │                ◀────────────────┐  │
│             │ Load Players      │                │  Update UI     │  │
│             │ Load MeId         │                │  with stats    │  │
│             │ (on page reload)  │                │                │  │
│             │                   │                │                │  │
│             │                   │                │  Game Ends     │  │
│             │ Update Wins       │                │  User Wins     │  │
│             │ (local only)      │                │  Increment     │  │
│             │                   │                │  wins locally  │  │
│             │ Save Players[]    │                │  (not saved)   │  │
│             │                   │                │                │  │
└──────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────┐
│                     AUTHENTICATED MODE DATA FLOW                      │
│                                                                       │
│  Browser    │  Local Storage    │    Supabase    │  Game State      │
│             │                   │                │                  │
│  User       │                   │                │                  │
│   │         │                   │                │                  │
│   ├─ Sign   │                   │                │                  │
│   │ Up      │                   │                │                  │
│   │         │                   │                │                  │
│   │ Enter   │                   │ Validate       │                  │
│   │ Email   │                   │ Email          │                  │
│   │ Pass    │                   │ Format         │                  │
│   │ User    │                   │                │                  │
│   │         │                   │ Hash Pass      │                  │
│   │         │                   │ Create Auth    │                  │
│   │         │                   │ User           │                  │
│   │         │                   │                │                  │
│   │         │                   │ Check Username │                  │
│   │         │                   │ Unique?        │                  │
│   │         │                   │                │                  │
│   │         │                   │ Create Profile │                  │
│   │         │                   │ {id, username, │                  │
│   │         │                   │  email, wins,  │                  │
│   │         │                   │  points}       │                  │
│   │         │                   │                │                  │
│   │         │ Store Session     │                │ Load Profile    │
│   │         │ Token (JWT)       │ Return Session │ and Display     │
│   │         │                   │                │                  │
│   │ Login   │ Retrieve Session  │ Validate Token │                  │
│   │ Again   │ Token             │ Return Profile │ Load Stats      │
│   │         │                   │                │                  │
│   ├─ Play   │                   │                │                  │
│   │ Game    │                   │                │                  │
│   │         │                   │                │                  │
│   │ Win     │                   │ UPDATE wins    │ Increment wins  │
│   │         │                   │ UPDATE points  │ UI updates      │
│   │         │                   │                │                  │
│   │         │                   │ Return updated │ Display stats   │
│   │         │                   │ profile        │                  │
│   │         │                   │                │                  │
│   ├─ Logout│ Clear Session      │ Clear Token    │                  │
│   │         │ Clear MeId        │                │                  │
│   │         │                   │                │                  │
└──────────────────────────────────────────────────────────────────────┘
```

## Username Validation Flow

```
    User Types Username
           │
           ▼
    ┌─────────────────┐
    │ Sanitize Input  │
    │ lowercase       │
    │ remove special  │
    │ max 16 chars    │
    └────────┬────────┘
             │
             ▼
    ┌─────────────────────────┐
    │ Debounce 500ms          │
    │ (avoid spam requests)   │
    └────────┬────────────────┘
             │
             ▼
    ┌──────────────────────────┐
    │ Check Supabase           │
    │ SELECT * FROM users      │
    │ WHERE username = ?       │
    └────────┬─────────────────┘
             │
        ┌────┴────┐
        │          │
        ▼          ▼
    Found?    Not Found?
        │          │
        │          ▼
        │    ┌────────────────┐
        │    │ Show GREEN ✓   │
        │    │ Available!     │
        │    └────────────────┘
        │
        ▼
    ┌────────────────┐
    │ Show RED ✗     │
    │ Taken!         │
    └────────────────┘
    
    User can only submit when ✓
```

## Database Query Patterns

```
┌──────────────────────────────────────┐
│  Check Username Availability         │
├──────────────────────────────────────┤
│ SELECT id FROM users                 │
│ WHERE username = 'myusername'        │
│                                      │
│ Returns:                             │
│ - Row: taken ✗                       │
│ - Empty: available ✓                 │
│ - Error: network issue               │
└──────────────────────────────────────┘

┌──────────────────────────────────────┐
│  Get User Profile                    │
├──────────────────────────────────────┤
│ SELECT * FROM users                  │
│ WHERE id = 'user-uuid'               │
│                                      │
│ Returns:                             │
│ {                                    │
│   id: 'uuid',                        │
│   username: 'myusername',            │
│   email: 'email@example.com',        │
│   points: 150,                       │
│   wins: 5                            │
│ }                                    │
└──────────────────────────────────────┘

┌──────────────────────────────────────┐
│  Create User Profile                 │
├──────────────────────────────────────┤
│ INSERT INTO users (id, username,     │
│   email, points, wins)               │
│ VALUES ('uuid', 'name', 'email',     │
│   0, 0)                              │
│                                      │
│ Returns: Created user object         │
└──────────────────────────────────────┘

┌──────────────────────────────────────┐
│  Update User Stats                   │
├──────────────────────────────────────┤
│ UPDATE users                         │
│ SET wins = ?, points = ?             │
│ WHERE id = ?                         │
│                                      │
│ Returns: Updated user object         │
└──────────────────────────────────────┘
```

## State Management Hierarchy

```
App Level
├── AuthProvider (Context)
│   ├── session (Supabase)
│   ├── user (Profile)
│   ├── loading
│   ├── error
│   └── methods (signUp, signIn, signOut)
│
└── Home Component
    ├── players (Local array)
    ├── meId (Current player ID)
    ├── screen (Current view)
    ├── isAuthenticating (Loading)
    │
    └── Uses useAuth hook
        ├── Access user data
        ├── Call auth methods
        └── Update game state
```

## Performance Flow

```
Page Load
    │
    ├─ AuthProvider initializes
    │  ├─ Check session (100ms)
    │  └─ Fetch user profile (200ms)
    │
    ├─ Show loading spinner (if > 100ms)
    │
    └─ Render HomeScreen
        ├─ User clicks action
        └─ Handle auth or guest flow

Auth Operation
    │
    ├─ User input validation (instant)
    ├─ Debounced username check (500ms + DB)
    ├─ Submit (disable button during)
    ├─ Supabase processes (200-500ms)
    │
    └─ Success: Navigate to Lobby
       OR Error: Show message

Game Stats Update
    │
    ├─ Game ends
    ├─ Update local state (instant)
    ├─ If authenticated:
    │  ├─ Call updateUserStats (async)
    │  └─ Non-blocking (don't wait)
    │
    └─ Show results
```

---

These diagrams show the complete flow of the authentication system from the user's perspective through the code and data layers.
