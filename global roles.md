
# Frontend Architecture Guide

> This document is the single source of truth for how the codebase is organized.
> Read it before adding, moving, or importing any file.

---

## 1. Philosophy

We use a **hybrid structure**:

- **`features/`** — self-contained, vertical slices of the app (auth, cart, profile...).
- **`shared/`** — horizontal, reusable code used across features (design system, API client, utils).
- **`navigation/`** — central, because navigation ties all features together.
- **`app/`** — app-level setup (providers, root component).

The goal: **delete a feature folder → the feature is gone, nothing else breaks.**

---

## 2. Directory Structure

```
src/
├── app/                    # App-level setup
│   ├── App.tsx             # Root component
│   └── providers.tsx       # QueryClient, Theme, Auth, etc.
│
├── features/               # Vertical slices (one folder per feature)
│   └── <feature-name>/
│       ├── api/            # API calls specific to this feature
│       ├── components/     # UI components only used here
│       ├── hooks/          # Feature-specific hooks
│       ├── screens/        # Screens for this feature
│       ├── store/          # Feature-scoped state (if any)
│       ├── types.ts        # Types owned by this feature
│       └── index.ts        # Public API of the feature (barrel)
│
├── shared/                 # Cross-feature, reusable code
│   ├── api/
│   │   ├── client.ts       # axios instance + interceptors
│   │   └── queryClient.ts  # React Query client
│   ├── components/         # Design system primitives (Button, Input...)
│   ├── hooks/              # Generic hooks (useDebounce, useKeyboard)
│   ├── theme/              # colors, typography, spacing, radii
│   ├── config/             # env vars, constants
│   ├── utils/              # pure helpers (formatters, validators)
│   └── types/              # Global shared types
│
└── navigation/             # Central navigation
    ├── RootNavigator.tsx
    ├── AuthStack.tsx
    └── MainTabs.tsx
```

---

## 3. The Golden Rules

### DO

1. **Keep each feature self-contained.** Everything a feature needs lives inside its own folder.
2. **Expose a feature through its `index.ts`.** Other parts of the app import from the barrel, never from deep paths.
   ```ts
   // Good
   import { LoginScreen } from '@/features/auth';
   ```
3. **Put truly reusable code in `shared/`.** If two features need it, it moves to `shared/`.
4. **Use path aliases.** Always import via `@/`, never `../../../`.
5. **Define types next to where they're used.** Feature types → feature folder. Global types → `shared/types`.

### DON'T

1. **Never import from one feature into another.**
   ```ts
   //  Bad — auth importing from cart
   import { useCart } from '@/features/cart';
   ```
   Instead:
   - Move the shared piece to `shared/`, **or**
   - Pass data through navigation params / global store.

2. **Never put a screen outside of a feature.** Screens belong to the feature they serve.

3. **Never put business logic in `shared/`.** `shared/` is for generic, domain-agnostic code.

4. **Never create a `common/`, `misc/`, `helpers/` folder.** If you can't name it, it doesn't belong.

5. **Never bypass the API client.** All HTTP calls go through `shared/api/client.ts`.

---

## 4. Where Does This File Go?

Ask these questions in order:

| If the file is... | It goes in... |
|---|---|
| A screen for the login flow | `features/auth/screens/` |
| A `Button` used everywhere | `shared/components/` |
| A `LoginButton` used only in auth | `features/auth/components/` |
| An API call for `/auth/login` | `features/auth/api/` |
| The axios instance itself | `shared/api/client.ts` |
| A `formatDate` helper | `shared/utils/` |
| A `useAuth` hook used across features | `shared/hooks/` **only if truly generic** — otherwise keep it in `features/auth/hooks/` |
| A type for the `User` model | `features/auth/types.ts` (or `shared/types` if used by 3+ features) |
| Navigation config | `navigation/` |

> **Rule of thumb:** Start inside a feature. Promote to `shared/` only when a **second** feature needs it.

---

## 5. Feature Anatomy (Example: `auth`)

```
features/auth/
├── api/
│   └── authApi.ts          # login(), logout(), refreshToken()
├── components/
│   ├── LoginForm.tsx
│   └── SocialButtons.tsx
├── hooks/
│   ├── useLogin.ts
│   └── useSession.ts
├── screens/
│   ├── LoginScreen.tsx
│   └── RegisterScreen.tsx
├── store/
│   └── authSlice.ts        # token, user, status
├── types.ts                # LoginPayload, AuthResponse, User
└── index.ts                # exports LoginScreen, RegisterScreen, useSession
```

**`index.ts` example:**
```ts
// features/auth/index.ts
export { LoginScreen } from './screens/LoginScreen';
export { RegisterScreen } from './screens/RegisterScreen';
export { useSession } from './hooks/useSession';
export type { User, AuthResponse } from './types';
```

Only what's exported here is considered public. Everything else is private to the feature.

---

## 6. Import Rules (Enforced)

Allowed:
- `features/*` → `shared/*` 
- `features/*` → `navigation/*` 
- `navigation/*` → `features/*` (only via barrel) 
- `app/*` → anything 

Forbidden:
- `features/A` → `features/B` 
- `shared/*` → `features/*` 
- Deep imports like `@/features/auth/screens/LoginScreen` (use the barrel) 

---

## 7. Adding a New Feature — Checklist

1. Create `features/<name>/` with subfolders as needed.
2. Add `types.ts` and `index.ts`.
3. Build screens inside `features/<name>/screens/`.
4. Register the screen in `navigation/`.
5. Export the public surface via `index.ts`.
6. If something is needed by a second feature, move it to `shared/`.

---

## 8. State Management Convention

- **Server state** (API data) → React Query. No exceptions.
- **Feature-local UI state** → `useState` / `useReducer` inside the feature.
- **Cross-feature client state** (auth session, theme) → global store (`shared/store` or context in `app/providers.tsx`).
- **Never duplicate server data in global store.**

---

## 9. Naming Conventions

| Thing | Convention | Example |
|---|---|---|
| Folders | kebab-case | `user-profile/` |
| Components | PascalCase | `LoginForm.tsx` |
| Hooks | camelCase, `use` prefix | `useSession.ts` |
| Types | PascalCase | `AuthResponse` |
| Constants | SCREAMING_SNAKE | `API_TIMEOUT` |

---

## 10. When in Doubt

Ask: **"If I delete this folder, does the rest of the app still compile?"**
If the answer is no, the dependency is wrong.

---

*Update this file whenever the structure changes. It is a living document.*