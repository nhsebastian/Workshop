# Esports Practice Journal — Design Spec

**Date:** 2026-05-12
**Status:** Approved for planning

## One-liner

A single-page Vite/React/TS/Tailwind app where an esports player logs daily practice sessions with rich structure, then scans recent sessions to spot patterns. Local, in-memory, demo-only.

## Goals

- Demonstrate the full Define → Plan → Build → Verify → Review workflow inside the 25-minute workshop timebox.
- Produce a UI that visibly reads as "for esports players" at a glance (game, rank, focus areas).
- Keep the build small enough that TDD is feasible end-to-end on the data layer.

## Non-goals

- Auth, multi-user, sharing.
- Editing or deleting entries (read + create only in v1).
- Persistence across refresh (in-memory store, seeded each load).
- Charts, trends, or analytics over time.
- Dark mode (out of scope for v1; can be added later).
- Deployment, hosting, observability — per workshop rules.

## Primary user flow

1. Player lands on the app and sees a list of recent practice sessions (newest first), seeded with ~3 example entries.
2. Player clicks **New session**; a form opens (inline panel or modal — implementer's call).
3. Player fills the form and submits; the new entry appears at the top of the list.
4. Player clicks an entry to read its full notes (inline expand on the card).

## Data model

```ts
type Game =
  | "Valorant"
  | "League of Legends"
  | "CS2"
  | "Dota 2"
  | "Rocket League"
  | "Other";

type Mood = "Locked in" | "Solid" | "Flat" | "Tilted";

type FocusArea =
  | "Aim"
  | "Positioning"
  | "Comms"
  | "Macro"
  | "Mental"
  | "VOD review"
  | "Warmup"
  | "Other";

type Session = {
  id: string;            // uuid, generated client-side
  date: string;          // ISO date (YYYY-MM-DD), defaults to today
  game: Game;
  rank: string;          // free text — varies per game ("Diamond 2", "Immortal 1")
  sessionMinutes: number; // > 0
  mood: Mood;
  focusAreas: FocusArea[]; // multi-select; can be empty
  notes: string;         // free text — required, non-empty
};
```

## Architecture

Small and deliberately flat. Each file has one job.

| File | Responsibility |
|---|---|
| `src/lib/types.ts` | `Session` type, enum constants (`GAMES`, `MOODS`, `FOCUS_AREAS`). |
| `src/lib/sessions.ts` | Pure functions: `createSession(input)`, `listSessions(sessions)` (sorts newest first), `seedSessions()` (returns sample data). No React. |
| `src/state/useSessions.ts` | Tiny React hook wrapping `useState<Session[]>`, seeded on first render. Exposes `sessions` and `addSession`. |
| `src/components/SessionList.tsx` | Renders an array of `SessionCard`s. |
| `src/components/SessionCard.tsx` | One entry — collapsed by default, expands inline to show full notes. |
| `src/components/SessionForm.tsx` | Controlled form for a new session; validates and calls `addSession`. |
| `src/App.tsx` | Header + "New session" button + list. Owns the hook. |

### Why this shape

- One screen, one hook, no context/store — the simplest thing that works.
- The pure `sessions.ts` module is fully unit-testable without React.
- Components stay small enough to hold in context during edits.

## State and data flow

- All state lives in `useSessions`, a hook around `useState<Session[]>`.
- `useSessions` is initialized once with `seedSessions()` on first render.
- The form's submit handler calls `addSession(input)`, which calls `createSession(input)` and prepends to the array.
- The list reads `sessions` (already sorted newest-first by `listSessions`, or sorted on insert — implementer's call).

## Form validation

Required fields and rules:

- `game`: must be one of the enum values (defaults to the first option in the dropdown — never empty).
- `sessionMinutes`: number, must be `> 0`.
- `notes`: string, must be non-empty after trim.

Optional / always-valid:
- `date` defaults to today's ISO date if blank.
- `rank` can be empty.
- `mood` defaults to "Solid".
- `focusAreas` can be empty.

Validation errors render inline next to the field. The submit button is enabled at all times; clicking it surfaces errors if any. No network, no async validation.

## Testing strategy (TDD targets)

- `src/lib/sessions.test.ts`
  - `createSession` returns a well-formed `Session` with a uuid `id` and the provided fields.
  - `createSession` fills defaults (today's date, mood "Solid") when fields are omitted.
  - `listSessions` sorts by `date` descending (newest first); ties broken by insertion order.
  - `seedSessions` returns ≥ 2 sample entries with valid shapes.
- One smoke test that renders `<App />` and asserts the seeded entries appear.

We do **not** test form pixels — TDD covers the data layer, the in-browser check covers the UI.

## Error handling

In-memory, no network. The only error surface is form validation (above). No try/catch theater elsewhere — there are no fallible operations to guard.

## Out of scope (recap)

- Auth, multi-user, sharing.
- Edit / delete entries.
- Persistence across refresh.
- Analytics, trends, charts.
- Dark mode.
- Deploy / hosting / observability.

## Open questions

None at design time. Any decisions deferred to the implementer (e.g. inline form panel vs. modal) are flagged in the architecture table above.
