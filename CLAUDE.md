# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

A workshop repo: small apps built for live 25-minute demos. "Workshop" is the meta-context, never the name of an app. Each app lives in its own top-level directory (currently `reservations/`). Apps run locally only — no deploy target, no production hardening.

Read `.claude/CLAUDE.md` and everything in `.claude/rules/` at session start. Those files (gitignored, local-only) define the operating principles, audience, 5-step workflow, and the 25-minute hard timebox that govern how work is done here. This file covers what those rules don't: the concrete code.

## Apps

### `reservations/` — Vite + React 19 + TypeScript + Tailwind v4

The active demo app: pick a room, choose dates, see your bookings. State is in-memory (no persistence), data is hardcoded in `src/lib/rooms.ts`.

Commands (run from `reservations/`):

```bash
npm run dev          # start Vite dev server
npm run build        # tsc -b && vite build
npm run lint         # eslint .
npm run test         # vitest run (one-shot)
npm run test:watch   # vitest in watch mode
npx vitest run src/lib/reservations.test.ts   # run a single test file
npx vitest run -t "hasOverlap"                # run tests matching a name
```

Tests use **Vitest + jsdom + Testing Library**. Config: [reservations/vitest.config.ts](reservations/vitest.config.ts); global setup imports `@testing-library/jest-dom` in [reservations/src/test-setup.ts](reservations/src/test-setup.ts).

Tailwind v4 is wired via the **Vite plugin** ([reservations/vite.config.ts](reservations/vite.config.ts)) — there is no `tailwind.config.js` and no PostCSS config. Utilities are pulled from `@import "tailwindcss"` in [reservations/src/index.css](reservations/src/index.css).

## Architecture (reservations)

The app separates **pure domain logic** from **React state** from **presentation** — this split is the thing future demos build on.

- `src/lib/` — **pure, testable** domain. [reservations.ts](reservations/src/lib/reservations.ts) holds `nightsBetween`, `hasOverlap`, and `createBooking` (returns a `{ ok: true, booking } | { ok: false, error }` discriminated union — callers handle both branches). [types.ts](reservations/src/lib/types.ts) is the single source of truth for `Room` and `Booking`. [rooms.ts](reservations/src/lib/rooms.ts) is hardcoded seed data. No React imports here.
- `src/state/` — React glue. [useReservations.ts](reservations/src/state/useReservations.ts) wraps a `useState<Booking[]>` and exposes `addBooking`. In-memory only; refresh wipes state.
- `src/components/` — presentation. `RoomCard` (room tile + "Book" CTA), `BookingModal` (date form, calls `createBooking` from the lib, surfaces validation errors inline), `BookingsList` (renders bookings with room name + total price, empty state when none).
- `src/App.tsx` — composes the three: maps rooms to `RoomCard`s, opens `BookingModal` on selection, renders `BookingsList`. Rooms are passed as props into `BookingModal` and `BookingsList` rather than imported inside them — see commits `0345f8d` / `6e99dcb`.

When adding features, keep this discipline: new domain rules go in `src/lib/` with tests next to them (`*.test.ts`), state hooks go in `src/state/`, components stay presentation-focused and receive data via props.

## Workflow expectations

The 5-step workflow (Define → Plan → Build → Verify → Review, ≤ 25 min total) and the requirement to use `superpowers:*` skills throughout come from `.claude/CLAUDE.md` and `.claude/rules/workshop.md`. Don't relitigate them here — just follow them, and announce the active step as you go.

Do not commit, push, or open PRs unless the user explicitly asks. End work with uncommitted changes by default.
