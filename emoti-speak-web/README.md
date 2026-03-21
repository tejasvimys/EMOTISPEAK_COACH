# EmotiSpeak Coach – Web Client

A React + TypeScript + Vite PWA for child-friendly speech therapy practice at home.

## What's currently implemented

- **User authentication**: Parent login, child profile management
- **Child-friendly practice flow**:
  - Sound target selection (backend-driven)
  - Word list loading from API (3 sounds: /r/, /s/, /l/ with 5 words each)
  - Speaking interface with progress tracking
  - Per-attempt celebration (floating emoji)
  - Session finale (confetti + banner)
- **Age-aware theming**:
  - Ages 4–6: bright colors, larger fonts, more playful mascot
  - Ages 7–10: slightly muted colors, more "coach-like" layout
- **PWA capabilities**: installable on desktop, offline UI, service worker
- **API integration**: Connects to EmotiSpeak Coach backend at `http://localhost:5147` (configurable via `VITE_API_BASE_URL`)

## Development

```bash
npm install
npm run dev      # Start dev server at localhost:5174
npm run lint     # Run ESLint
npm run build    # Build for production
npm run preview  # Preview production build locally
```

## Build stack

- React 19.2.4 with TypeScript 5.9.3
- Vite 8.0.0 for fast dev & optimized builds
- React Router 7.13.1 for navigation
- canvas-confetti 1.9.4 for animations
- Vite PWA plugin for installability and offline support

## Environment configuration

Set `VITE_API_BASE_URL` to point to your backend (defaults to `http://localhost:5147`):

```bash
# .env.development
VITE_API_BASE_URL=http://localhost:5147
```

