# Tasks — Esports Practice Tracker (Design)

**Date:** 2026-05-11
**Location:** `tasks/` (subdirectory of this repo)
**Stack:** Vite + React + TypeScript + Tailwind, Vitest for tests

## Purpose

A two-role demo app where an esports **coach** assigns practice tasks
(e.g. "1 hour aim training") to a **player**, and the player marks them
done. State persists in `localStorage` so the demo survives a refresh.

This is a workshop app — local-only, no deploy, no real auth.

## Primary user flow

1. User opens the app. A header has a **Coach / Player** toggle.
2. **Coach view:** form with `title`, `skill`, `due date`. Submitting
   adds a task. List of all tasks with a delete button per row.
3. **Player view:** read-only list of tasks with a checkbox per row to
   mark done. Done tasks remain in the list with the title struck
   through and muted (e.g. Tailwind `line-through text-gray-400`).
4. Role choice and task list both persist in `localStorage`.

## Data model

```ts
type Task = {
  id: string;          // crypto.randomUUID()
  title: string;       // "1 hour aim training"
  skill: string;       // "aim", "map awareness", etc.
  dueDate: string;     // YYYY-MM-DD
  done: boolean;
  createdAt: string;   // ISO timestamp
};

type Role = 'coach' | 'player';
```

Storage keys:
- `tasks:v1` — `Task[]`
- `role:v1`  — `Role`

## Module layout

| File | Responsibility | Tested? |
|---|---|---|
| `src/lib/tasks.ts` | Pure CRUD: `createTask`, `toggleDone`, `deleteTask`. Plus `loadTasks`/`saveTasks` (localStorage I/O). | Yes (Vitest) |
| `src/components/RoleToggle.tsx` | Coach/Player segmented control in header; reads/writes `role:v1`. | No |
| `src/coach/CoachView.tsx` | Form (title, skill, due date) + task list with delete. | No |
| `src/player/PlayerView.tsx` | Read-only list with done checkbox. | No |
| `src/App.tsx` | Reads role, renders the right view, owns the `Task[]` state. | No |

Each module has one clear purpose. `tasks.ts` is the only place
localStorage is touched.

## TDD strategy

Tests cover `src/lib/tasks.ts`:

- `createTask` returns a new array with a well-formed Task appended.
- `toggleDone(id)` flips `done` on the matching task; no-op if id missing.
- `deleteTask(id)` removes the matching task; no-op if id missing.
- `loadTasks` returns `[]` when nothing is stored.
- `saveTasks` + `loadTasks` round-trip an array unchanged.

Pure functions where possible; localStorage is mocked in tests via
`vi.stubGlobal` on `localStorage`.

No component tests — that's covered by the manual verify step.

## Out of scope

Per `.claude/rules/workshop.md`:

- Real auth, accounts, multi-device sync
- Backend / database (we use `localStorage`)
- Deployment, hosting, env config beyond Vite defaults
- Row-level security, audit logs, observability
- Backwards-compatible migrations of the `tasks:v1` schema

## Verification (manual)

1. `npm run dev` — app loads.
2. Toggle to **Coach** — add a task with all three fields. Confirm it
   appears in the list.
3. Toggle to **Player** — confirm the same task appears, check the box,
   confirm done state is visible.
4. Refresh the page — tasks and role both survive.
5. Delete a task from Coach view — confirm it disappears from Player view.

## Open assumptions

- One player, one coach, single device. No concept of "which player" —
  the app shows the same task list to whoever toggles to Player.
- Done tasks stay in the list (not auto-archived). Coach can delete.
