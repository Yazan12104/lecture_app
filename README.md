This is an empty [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   or
   npm start
   ```
Project Structure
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