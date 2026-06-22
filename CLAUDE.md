# CLAUDE.md

## Commands
- **Dev Server:** `npm run dev`
- **Production Build:** `npm run build`
- **Lint Check:** `npm run lint`
- **Preview Build:** `npm run preview`

## Tech Stack
- React 19 + TypeScript + Vite
- Tailwind CSS v4 (via `@tailwindcss/vite`)
- Lucide React (icons)
- Vanilla HTML/JS/CSS, no external UI library

## Code Guidelines
- **API Client:** Centralized in `src/lib/api.ts`. Injects `x-api-key` header automatically using the stored auth state. No raw `fetch` in UI components.
- **Mock Mode:** Default `USE_MOCKS` flag toggles mock data implementation in `api.ts`. Interchanging mock and live implementations must require zero component changes.
- **Types:** Single source of truth in `src/lib/types.ts`. Keep backend schemas mirrored exactly.
- **Aesthetics:** High-quality dark/light mode responsive layouts, smooth hover transitions, clean tables, dynamic badges, clear headers.
- **Prose-light:** Favor simple, clear, concise comments. Keep layout clean.
