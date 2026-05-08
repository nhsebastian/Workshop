# Calorie Tracker — Design

**Date:** 2026-05-08
**Workshop timebox:** 25 minutes total (Define → Plan → Build → Verify → Review → Ship)

## What it does

A single-screen web app where the user logs foods with a calorie count and sees today's running total against an optional daily goal. Entries persist in Supabase, scoped to an anonymous per-browser device ID stored in `localStorage`. No login.

## Stack

- **Frontend:** Vite + React + TypeScript + Tailwind
- **Backend:** Supabase Postgres (browser-side calls via `@supabase/supabase-js` with the anon key)
- **Hosting:** Vercel (static build, `npm run build` → `dist/`)

## Identity model

- On first visit, the client generates a UUID v4 and stores it in `localStorage` under `calorie_tracker_user_id`.
- Every row written to Supabase carries this UUID as `user_id`.
- Reads filter on `user_id` client-side.
- **Privacy posture (called out in README):** RLS is open on this table — anyone with the anon key can query all rows. The privacy guarantee is "opaque UUID, not real auth." In production, swap in Supabase Auth and a policy keyed to `auth.uid()`.

## Schema

Checked in as `supabase/schema.sql`:

```sql
create table entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  name text not null,
  calories integer not null check (calories >= 0),
  created_at timestamptz not null default now()
);
create index entries_user_created_idx on entries (user_id, created_at desc);
alter table entries enable row level security;
create policy "anon read/write" on entries for all to anon using (true) with check (true);
```

## Components

- `App.tsx` — top-level state (entries, goal), loads today's entries on mount, renders layout
- `EntryForm.tsx` — controlled inputs for name + calories, calls `add` on submit
- `EntryList.tsx` — renders today's entries, delete button per row
- `DailyTotal.tsx` — sum of today's calories + optional goal bar
- `GoalInput.tsx` — sets/clears the daily goal (stored in `localStorage`)
- `lib/supabase.ts` — client init from `import.meta.env`
- `lib/userId.ts` — `getUserId()` returns a UUID, creating + persisting one if absent
- `lib/entries.ts` — `listToday(userId)`, `add(userId, name, calories)`, `remove(id)`

## Data flow

1. Mount → read `userId` from localStorage (create if missing) → compute the user's local-day start (`new Date(); setHours(0,0,0,0)`) → query `entries` where `user_id = userId AND created_at >= localDayStart`. Day boundaries follow the user's browser timezone, not UTC.
2. Add → optimistic prepend to list → insert row → on error, roll back.
3. Delete → optimistic remove → delete row → on error, restore.

## Testing (TDD)

Unit tests on the two pure-logic modules:

- `lib/userId.test.ts` — returns existing UUID; creates and persists one if absent; returns the same UUID on subsequent calls.
- `lib/entries.test.ts` — `listToday` filters by user_id and the local-day start (caller passes `Date`); `add` inserts with the right shape; `remove` deletes by id. Supabase client is mocked.

Component-level tests are **skipped** to fit the timebox; replaced by a manual smoke test in the Verify step (load page, add an entry, delete it, refresh, confirm persistence).

## Env + deploy

- `.env.example` — `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
- `npm run build` produces `dist/`
- `vercel deploy --prod` ships it
- README documents: create Supabase project → run `supabase/schema.sql` in the SQL editor → paste URL + anon key into Vercel env vars → deploy.

## Out of scope (YAGNI)

Edit entries, multi-day history, food database lookup, AI calorie estimation, charts, dark mode, accounts, sharing, export.

## Risks

- **Timebox:** Supabase setup (project creation, schema run, env wiring) is the most likely thing to blow the budget. Mitigation: verify the schema runs cleanly locally first; have the SQL ready to paste.
- **RLS posture:** open policy is honest for a workshop but unsuitable for real PII. README must call this out.
