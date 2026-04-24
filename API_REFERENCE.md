# API Reference - Authentication System

Quick reference for using the authentication system in your code.

## useAuth Hook

```typescript
import { useAuth } from "@/contexts/AuthContext";

const { user, session, isGuest, loading, error, signUp, signIn, signOut } = useAuth();
```

### Properties

| Property | Type | Description |
|----------|------|-------------|
| `user` | `User \| null` | Current authenticated user or null |
| `session` | `Session \| null` | Supabase auth session |
| `isGuest` | `boolean` | True if playing as guest |
| `loading` | `boolean` | True while initializing auth |
| `userLoading` | `boolean` | True while fetching user profile |
| `error` | `AuthError \| null` | Last auth error if any |

### Methods

#### `signUp(email, password, username): Promise<void>`

Create a new account.

```typescript
try {
  await signUp("user@example.com", "password123", "myusername");
  // Account created, user is authenticated
} catch (err) {
  console.error("Signup failed:", err);
}
```

#### `signIn(email, password): Promise<void>`

Login to existing account.

```typescript
try {
  await signIn("user@example.com", "password123");
  // User is authenticated
} catch (err) {
  console.error("Login failed:", err);
}
```

#### `signOut(): Promise<void>`

Logout current user.

```typescript
try {
  await signOut();
  // User is logged out
} catch (err) {
  console.error("Logout failed:", err);
}
```

## User Type

```typescript
type User = {
  id: string;          // UUID from Supabase Auth
  username: string;    // Unique username
  email: string;       // User email address
  points: number;      // Total points earned
  wins: number;        // Total games won
};
```

## Supabase Functions

### checkUsernameAvailability

Check if a username is available.

```typescript
import { checkUsernameAvailability } from "@/lib/supabase";

const available = await checkUsernameAvailability("myusername");
if (available) {
  console.log("Username is available!");
} else {
  console.log("Username already taken");
}
```

**Parameters:**
- `username` (string) - Username to check (2+ chars)

**Returns:** `Promise<boolean>` - true if available, false if taken

### getOrCreateUserProfile

Get existing user profile or create new one.

```typescript
import { getOrCreateUserProfile } from "@/lib/supabase";

const profile = await getOrCreateUserProfile(userId, "myusername");
console.log(profile.username);
console.log(profile.wins);
console.log(profile.points);
```

**Parameters:**
- `userId` (string) - UUID from auth
- `username` (string, optional) - Required for new users

**Returns:** `Promise<User>`

### updateUserStats

Update user's wins and points.

```typescript
import { updateUserStats } from "@/lib/supabase";

await updateUserStats(userId, 5, 150);
// User now has 5 wins and 150 points
```

**Parameters:**
- `userId` (string) - UUID from auth
- `wins` (number) - New win count
- `points` (number) - New point count

**Returns:** `Promise<User>`

### getCurrentUserProfile

Get current user's profile from database.

```typescript
import { getCurrentUserProfile } from "@/lib/supabase";

const profile = await getCurrentUserProfile(userId);
if (profile) {
  console.log(`${profile.username} has ${profile.wins} wins`);
}
```

**Parameters:**
- `userId` (string) - UUID from auth

**Returns:** `Promise<User | null>`

## Component Examples

### Display Current User

```typescript
import { useAuth } from "@/contexts/AuthContext";

export function UserCard() {
  const { user, isGuest } = useAuth();
  
  if (isGuest) {
    return <div>Playing as guest</div>;
  }
  
  return (
    <div>
      <h2>{user?.username}</h2>
      <p>Wins: {user?.wins}</p>
      <p>Points: {user?.points}</p>
    </div>
  );
}
```

### Loading State

```typescript
import { useAuth } from "@/contexts/AuthContext";

export function App() {
  const { loading } = useAuth();
  
  if (loading) {
    return <div>Loading...</div>;
  }
  
  return <YourApp />;
}
```

### Handle Auth Errors

```typescript
import { useAuth } from "@/contexts/AuthContext";
import { useState } from "react";

export function LoginForm() {
  const { signIn, error: authError } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  const handleLogin = async () => {
    try {
      await signIn(email, password);
      // Successfully logged in
    } catch (err) {
      console.error("Login error:", err);
    }
  };
  
  return (
    <form onSubmit={(e) => { e.preventDefault(); handleLogin(); }}>
      <input value={email} onChange={(e) => setEmail(e.target.value)} />
      <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" />
      {authError && <div className="error">{authError.message}</div>}
      <button type="submit">Login</button>
    </form>
  );
}
```

### Update Stats After Game

```typescript
import { useAuth } from "@/contexts/AuthContext";
import { updateUserStats } from "@/lib/supabase";

export function GameResult({ won }) {
  const { user } = useAuth();
  
  const handleGameEnd = async () => {
    if (!user) return; // Guest mode, don't save
    
    try {
      const newWins = won ? user.wins + 1 : user.wins;
      const newPoints = user.points + (won ? 10 : 5);
      
      await updateUserStats(user.id, newWins, newPoints);
      console.log("Stats updated!");
    } catch (err) {
      console.error("Error updating stats:", err);
    }
  };
  
  return (
    <div>
      {won ? <p>You won!</p> : <p>Game over</p>}
      <button onClick={handleGameEnd}>Continue</button>
    </div>
  );
}
```

### Conditional Rendering Based on Auth

```typescript
import { useAuth } from "@/contexts/AuthContext";

export function Navbar() {
  const { user, isGuest, signOut } = useAuth();
  
  return (
    <nav>
      {isGuest ? (
        <p>Guest mode</p>
      ) : (
        <>
          <p>Welcome, {user?.username}</p>
          <button onClick={signOut}>Logout</button>
        </>
      )}
    </nav>
  );
}
```

## Error Handling

```typescript
import { useAuth } from "@/contexts/AuthContext";

export function AuthComponent() {
  const { error, signIn } = useAuth();
  
  if (error) {
    return (
      <div className="error">
        <p>{error.message}</p>
      </div>
    );
  }
  
  // Common error codes
  // "invalid_credentials" - Wrong email/password
  // "invalid_email" - Invalid email format
  // "invalid_password_length" - Password too short
  // "user_already_exists" - Email already has account
}
```

## Supabase Client

Direct access to Supabase client if needed:

```typescript
import { supabase } from "@/lib/supabase";

// Get current session
const { data: { session } } = await supabase.auth.getSession();

// Sign out
await supabase.auth.signOut();

// Get current user
const { data: { user } } = await supabase.auth.getUser();
```

## Types

### User
```typescript
type User = {
  id: string;       // UUID
  username: string;
  email: string;
  points: number;
  wins: number;
};
```

### AuthContextType
```typescript
type AuthContextType = {
  session: Session | null;
  loading: boolean;
  error: AuthError | null;
  user: User | null;
  userLoading: boolean;
  signUp(email: string, password: string, username: string): Promise<void>;
  signIn(email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
  isGuest: boolean;
};
```

## Environment Variables

```bash
# .env.local
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

## Best Practices

✅ **Do**
- Always check if user is authenticated before updating stats
- Use try/catch when calling auth functions
- Show loading state during auth operations
- Validate input before calling functions

❌ **Don't**
- Store sensitive info in localStorage
- Call auth functions in render (use hooks instead)
- Expose secret keys in frontend code
- Assume user is logged in without checking

## Quick Patterns

### Check if user is authenticated
```typescript
const { user, isGuest } = useAuth();
const isAuthenticated = !isGuest && !!user;
```

### Show content only to authenticated users
```typescript
{!isGuest && user && <AdminPanel />}
```

### Handle loading state
```typescript
const { loading, userLoading } = useAuth();
if (loading || userLoading) return <Spinner />;
```

### Update profile with error handling
```typescript
try {
  await updateUserStats(user.id, wins, points);
} catch (err) {
  console.error("Failed to update stats:", err);
  showErrorNotification("Could not save progress");
}
```

---

For more info, see `AUTH_SYSTEM.md` and `ARCHITECTURE.md`
