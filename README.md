# 📱 React Native Expo Blueprint

A clean, production-ready starter scaffold for building React Native apps with Expo.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Expo (SDK 54) + Expo Router |
| Language | TypeScript |
| State | Redux Toolkit |
| Styling | NativeWind (TailwindCSS) |
| Navigation | Expo Router (file-based) |

## Project Structure

```
frontend/
├── app/
│   ├── _layout.tsx          # Root layout (Redux Provider)
│   ├── index.tsx            # Entry redirect
│   └── (tabs)/
│       ├── _layout.tsx      # Tab navigator
│       ├── index.tsx        # Home screen
│       └── profile.tsx      # Profile screen
├── components/              # Reusable UI components
├── constants/
│   └── colors.ts            # Color palette
├── hooks/                   # Custom React hooks
├── services/                # API service functions
├── store/
│   ├── index.ts             # Redux store
│   └── slices/
│       └── exampleSlice.ts  # Example slice template
├── types/                   # TypeScript interfaces & types
└── utils/                   # Utility/helper functions
```

## Getting Started

```bash
npm install
npx expo start
```

## Configuration

1. Edit `app.json` — set app name, slug, bundle identifier
2. Edit `constants/colors.ts` — set brand colors
3. Replace `YOUR_EAS_PROJECT_ID_HERE` in `app.json` with your EAS project ID (`eas init`)
