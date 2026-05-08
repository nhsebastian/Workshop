# Calorie Tracker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Single-screen calorie tracker that logs foods + calories against a daily goal, persists per-browser via Supabase, and ships to Vercel as a static site.

**Architecture:** Vite + React + TypeScript + Tailwind frontend. The browser calls Supabase Postgres directly with the anon key. Identity is an anonymous UUID stored in `localStorage` and stamped onto every row. RLS is open on the single `entries` table — privacy is "opaque UUID, not real auth," which is honest for a workshop and called out in the README.

**Tech Stack:** Vite, React 18, TypeScript, Tailwind CSS, Vitest, @supabase/supabase-js, Vercel.

**Spec:** [docs/superpowers/specs/2026-05-08-calorie-tracker-design.md](../specs/2026-05-08-calorie-tracker-design.md)

**Workshop timebox:** ~10 min for Build (this plan). If a task overruns, cut scope from later tasks (e.g. drop `GoalInput`), never extend the total.

---

## File Structure

**Created:**
- `package.json`, `tsconfig.json`, `tsconfig.node.json`, `vite.config.ts`, `index.html`, `src/main.tsx`, `src/index.css`, `tailwind.config.js`, `postcss.config.js` — Vite + Tailwind scaffolding
- `vitest.config.ts` — test runner config
- `.env.example` — `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
- `supabase/schema.sql` — DB schema + RLS policy
- `src/lib/supabase.ts` — Supabase client
- `src/lib/userId.ts` + `src/lib/userId.test.ts` — UUID identity
- `src/lib/entries.ts` + `src/lib/entries.test.ts` — CRUD
- `src/components/EntryForm.tsx`, `EntryList.tsx`, `DailyTotal.tsx`, `GoalInput.tsx`
- `src/App.tsx`
- `README.md`

**Modified:**
- `.gitignore` — add `node_modules`, `dist`, `.env`

---

## Task 1: Scaffold Vite + React + TS + Tailwind + Vitest

**Files:**
- Create: `package.json`, `tsconfig.json`, `tsconfig.node.json`, `vite.config.ts`, `vitest.config.ts`, `index.html`, `src/main.tsx`, `src/index.css`, `src/App.tsx`, `tailwind.config.js`, `postcss.config.js`
- Modify: `.gitignore`

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "calorie-tracker",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "test": "vitest run"
  },
  "dependencies": {
    "@supabase/supabase-js": "^2.45.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@types/react": "^18.3.3",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.1",
    "autoprefixer": "^10.4.19",
    "jsdom": "^24.1.0",
    "postcss": "^8.4.39",
    "tailwindcss": "^3.4.4",
    "typescript": "^5.5.3",
    "vite": "^5.3.4",
    "vitest": "^2.0.3"
  }
}
```

- [ ] **Step 2: Create `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "types": ["vitest/globals"]
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

- [ ] **Step 3: Create `tsconfig.node.json`**

```json
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true,
    "strict": true
  },
  "include": ["vite.config.ts", "vitest.config.ts"]
}
```

- [ ] **Step 4: Create `vite.config.ts`**

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
});
```

- [ ] **Step 5: Create `vitest.config.ts`**

```ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
  },
});
```

- [ ] **Step 6: Create `index.html`**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Calorie Tracker</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 7: Create `src/main.tsx`**

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

- [ ] **Step 8: Create `src/index.css`**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

- [ ] **Step 9: Create `src/App.tsx` (placeholder, fleshed out in Task 5)**

```tsx
export default function App() {
  return <div className="p-6">Calorie Tracker</div>;
}
```

- [ ] **Step 10: Create `tailwind.config.js`**

```js
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: { extend: {} },
  plugins: [],
};
```

- [ ] **Step 11: Create `postcss.config.js`**

```js
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
```

- [ ] **Step 12: Update `.gitignore`** — append:

```
node_modules
dist
.env
```

- [ ] **Step 13: Install + smoke-test the build**

Run: `npm install && npm run build`
Expected: `dist/` produced with no errors.

- [ ] **Step 14: Commit**

```bash
git add -- package.json tsconfig.json tsconfig.node.json vite.config.ts vitest.config.ts index.html src/main.tsx src/index.css src/App.tsx tailwind.config.js postcss.config.js .gitignore package-lock.json
git commit -m "chore: scaffold Vite + React + TS + Tailwind + Vitest"
```

---

## Task 2: Supabase schema + client + env

**Files:**
- Create: `supabase/schema.sql`, `.env.example`, `src/lib/supabase.ts`

- [ ] **Step 1: Create `supabase/schema.sql`**

```sql
create table if not exists entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  name text not null,
  calories integer not null check (calories >= 0),
  created_at timestamptz not null default now()
);

create index if not exists entries_user_created_idx
  on entries (user_id, created_at desc);

alter table entries enable row level security;

drop policy if exists "anon read/write" on entries;
create policy "anon read/write" on entries
  for all to anon
  using (true)
  with check (true);
```

- [ ] **Step 2: Create `.env.example`**

```
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR-ANON-KEY
```

- [ ] **Step 3: Create `src/lib/supabase.ts`**

```ts
import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !key) {
  throw new Error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY');
}

export const supabase = createClient(url, key);
```

- [ ] **Step 4: Commit**

```bash
git add supabase/schema.sql .env.example src/lib/supabase.ts
git commit -m "feat: add supabase schema, env template, and client"
```

---

## Task 3: `lib/userId` (TDD)

**Files:**
- Create: `src/lib/userId.ts`, `src/lib/userId.test.ts`

- [ ] **Step 1: Write the failing tests** — `src/lib/userId.test.ts`

```ts
import { beforeEach, describe, expect, it } from 'vitest';
import { getUserId } from './userId';

const KEY = 'calorie_tracker_user_id';

describe('getUserId', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns the stored UUID when one exists', () => {
    localStorage.setItem(KEY, '11111111-1111-1111-1111-111111111111');
    expect(getUserId()).toBe('11111111-1111-1111-1111-111111111111');
  });

  it('creates and persists a UUID when none exists', () => {
    expect(localStorage.getItem(KEY)).toBeNull();
    const id = getUserId();
    expect(id).toMatch(/^[0-9a-f-]{36}$/);
    expect(localStorage.getItem(KEY)).toBe(id);
  });

  it('returns the same UUID on repeated calls', () => {
    const a = getUserId();
    const b = getUserId();
    expect(a).toBe(b);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/lib/userId.test.ts`
Expected: FAIL — `getUserId` not exported / module not found.

- [ ] **Step 3: Implement `src/lib/userId.ts`**

```ts
const KEY = 'calorie_tracker_user_id';

export function getUserId(): string {
  const existing = localStorage.getItem(KEY);
  if (existing) return existing;
  const id = crypto.randomUUID();
  localStorage.setItem(KEY, id);
  return id;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/lib/userId.test.ts`
Expected: PASS — 3 tests.

- [ ] **Step 5: Commit**

```bash
git add src/lib/userId.ts src/lib/userId.test.ts
git commit -m "feat: anonymous device-ID identity (lib/userId)"
```

---

## Task 4: `lib/entries` (TDD)

**Files:**
- Create: `src/lib/entries.ts`, `src/lib/entries.test.ts`

- [ ] **Step 1: Write the failing tests** — `src/lib/entries.test.ts`

```ts
import { describe, expect, it, vi } from 'vitest';
import { listToday, addEntry, removeEntry, type Entry } from './entries';

function makeFakeClient() {
  const calls: any[] = [];

  const select = vi.fn(() => ({ eq, gte, order }));
  const eq = vi.fn(() => ({ gte, order }));
  const gte = vi.fn(() => ({ order }));
  const order = vi.fn(async () => ({ data: rows, error: null }));

  const insertSelect = vi.fn(async () => ({ data: [insertedRow], error: null }));
  const insert = vi.fn((row: any) => {
    calls.push({ insert: row });
    return { select: () => insertSelect() };
  });

  const deleteEq = vi.fn(async () => ({ error: null }));
  const del = vi.fn(() => ({ eq: (col: string, val: string) => {
    calls.push({ delete: { col, val } });
    return deleteEq();
  } }));

  let rows: Entry[] = [];
  let insertedRow: Entry = {
    id: 'new-id',
    user_id: 'u',
    name: 'Apple',
    calories: 95,
    created_at: '2026-05-08T10:00:00Z',
  };

  const from = vi.fn(() => ({ select, insert, delete: del }));

  return {
    client: { from } as any,
    setRows: (r: Entry[]) => { rows = r; },
    setInsertedRow: (r: Entry) => { insertedRow = r; },
    calls,
    spies: { from, select, eq, gte, order, insert, del },
  };
}

describe('listToday', () => {
  it('queries entries for the user since localDayStart, ordered by created_at desc', async () => {
    const fake = makeFakeClient();
    fake.setRows([
      { id: '1', user_id: 'u', name: 'Egg', calories: 70, created_at: '2026-05-08T08:00:00Z' },
    ]);
    const start = new Date('2026-05-08T00:00:00Z');
    const result = await listToday(fake.client, 'u', start);

    expect(fake.spies.from).toHaveBeenCalledWith('entries');
    expect(fake.spies.eq).toHaveBeenCalledWith('user_id', 'u');
    expect(fake.spies.gte).toHaveBeenCalledWith('created_at', start.toISOString());
    expect(fake.spies.order).toHaveBeenCalledWith('created_at', { ascending: false });
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Egg');
  });
});

describe('addEntry', () => {
  it('inserts a row with user_id, name, and calories and returns the inserted row', async () => {
    const fake = makeFakeClient();
    fake.setInsertedRow({
      id: 'x', user_id: 'u', name: 'Banana', calories: 105, created_at: '2026-05-08T09:00:00Z',
    });
    const result = await addEntry(fake.client, 'u', 'Banana', 105);
    expect(fake.calls[0]).toEqual({ insert: { user_id: 'u', name: 'Banana', calories: 105 } });
    expect(result.name).toBe('Banana');
    expect(result.id).toBe('x');
  });
});

describe('removeEntry', () => {
  it('deletes the row by id', async () => {
    const fake = makeFakeClient();
    await removeEntry(fake.client, 'row-1');
    expect(fake.calls[0]).toEqual({ delete: { col: 'id', val: 'row-1' } });
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/lib/entries.test.ts`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement `src/lib/entries.ts`**

```ts
import type { SupabaseClient } from '@supabase/supabase-js';

export type Entry = {
  id: string;
  user_id: string;
  name: string;
  calories: number;
  created_at: string;
};

export async function listToday(
  client: SupabaseClient,
  userId: string,
  localDayStart: Date,
): Promise<Entry[]> {
  const { data, error } = await client
    .from('entries')
    .select()
    .eq('user_id', userId)
    .gte('created_at', localDayStart.toISOString())
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Entry[];
}

export async function addEntry(
  client: SupabaseClient,
  userId: string,
  name: string,
  calories: number,
): Promise<Entry> {
  const { data, error } = await client
    .from('entries')
    .insert({ user_id: userId, name, calories })
    .select();
  if (error) throw error;
  if (!data || data.length === 0) throw new Error('Insert returned no row');
  return data[0] as Entry;
}

export async function removeEntry(
  client: SupabaseClient,
  id: string,
): Promise<void> {
  const { error } = await client.from('entries').delete().eq('id', id);
  if (error) throw error;
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/lib/entries.test.ts`
Expected: PASS — 3 tests.

- [ ] **Step 5: Commit**

```bash
git add src/lib/entries.ts src/lib/entries.test.ts
git commit -m "feat: entries CRUD against Supabase"
```

---

## Task 5: UI components + App wiring

**Files:**
- Create: `src/components/EntryForm.tsx`, `src/components/EntryList.tsx`, `src/components/DailyTotal.tsx`, `src/components/GoalInput.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Create `src/components/EntryForm.tsx`**

```tsx
import { useState, type FormEvent } from 'react';

type Props = {
  onAdd: (name: string, calories: number) => Promise<void>;
};

export default function EntryForm({ onAdd }: Props) {
  const [name, setName] = useState('');
  const [calories, setCalories] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cals = parseInt(calories, 10);
    if (!name.trim() || isNaN(cals) || cals < 0) return;
    setSubmitting(true);
    try {
      await onAdd(name.trim(), cals);
      setName('');
      setCalories('');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        type="text"
        placeholder="Food"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="flex-1 rounded border border-gray-300 px-3 py-2"
      />
      <input
        type="number"
        placeholder="Calories"
        value={calories}
        onChange={(e) => setCalories(e.target.value)}
        min={0}
        className="w-32 rounded border border-gray-300 px-3 py-2"
      />
      <button
        type="submit"
        disabled={submitting}
        className="rounded bg-emerald-600 px-4 py-2 text-white disabled:opacity-50"
      >
        Add
      </button>
    </form>
  );
}
```

- [ ] **Step 2: Create `src/components/EntryList.tsx`**

```tsx
import type { Entry } from '../lib/entries';

type Props = {
  entries: Entry[];
  onRemove: (id: string) => void;
};

export default function EntryList({ entries, onRemove }: Props) {
  if (entries.length === 0) {
    return <p className="text-gray-500 italic">No entries yet today.</p>;
  }
  return (
    <ul className="divide-y divide-gray-200 rounded border border-gray-200">
      {entries.map((e) => (
        <li key={e.id} className="flex items-center justify-between px-3 py-2">
          <span>{e.name}</span>
          <span className="flex items-center gap-3">
            <span className="font-mono">{e.calories} cal</span>
            <button
              onClick={() => onRemove(e.id)}
              className="text-sm text-red-600 hover:underline"
            >
              Remove
            </button>
          </span>
        </li>
      ))}
    </ul>
  );
}
```

- [ ] **Step 3: Create `src/components/DailyTotal.tsx`**

```tsx
type Props = {
  total: number;
  goal: number | null;
};

export default function DailyTotal({ total, goal }: Props) {
  const pct = goal && goal > 0 ? Math.min(100, (total / goal) * 100) : 0;
  return (
    <div className="rounded bg-gray-50 p-4">
      <div className="flex items-baseline justify-between">
        <span className="text-sm text-gray-500">Today</span>
        <span className="text-2xl font-semibold">
          {total}
          {goal ? <span className="text-base text-gray-500"> / {goal}</span> : null} cal
        </span>
      </div>
      {goal ? (
        <div className="mt-2 h-2 w-full rounded bg-gray-200">
          <div
            className={`h-2 rounded ${total > goal ? 'bg-red-500' : 'bg-emerald-500'}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      ) : null}
    </div>
  );
}
```

- [ ] **Step 4: Create `src/components/GoalInput.tsx`**

```tsx
import { useState } from 'react';

type Props = {
  goal: number | null;
  onChange: (goal: number | null) => void;
};

export default function GoalInput({ goal, onChange }: Props) {
  const [value, setValue] = useState(goal?.toString() ?? '');

  function commit() {
    const n = parseInt(value, 10);
    if (isNaN(n) || n <= 0) {
      onChange(null);
      setValue('');
    } else {
      onChange(n);
    }
  }

  return (
    <label className="flex items-center gap-2 text-sm text-gray-600">
      Daily goal
      <input
        type="number"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={commit}
        placeholder="e.g. 2000"
        className="w-28 rounded border border-gray-300 px-2 py-1"
        min={0}
      />
    </label>
  );
}
```

- [ ] **Step 5: Replace `src/App.tsx`**

```tsx
import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import { getUserId } from './lib/userId';
import {
  addEntry,
  listToday,
  removeEntry,
  type Entry,
} from './lib/entries';
import EntryForm from './components/EntryForm';
import EntryList from './components/EntryList';
import DailyTotal from './components/DailyTotal';
import GoalInput from './components/GoalInput';

const GOAL_KEY = 'calorie_tracker_daily_goal';

function startOfLocalDay(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export default function App() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [goal, setGoal] = useState<number | null>(() => {
    const raw = localStorage.getItem(GOAL_KEY);
    const n = raw ? parseInt(raw, 10) : NaN;
    return isNaN(n) ? null : n;
  });
  const [error, setError] = useState<string | null>(null);
  const userId = getUserId();

  useEffect(() => {
    listToday(supabase, userId, startOfLocalDay())
      .then(setEntries)
      .catch((e) => setError(String(e.message ?? e)));
  }, [userId]);

  function updateGoal(g: number | null) {
    setGoal(g);
    if (g === null) localStorage.removeItem(GOAL_KEY);
    else localStorage.setItem(GOAL_KEY, String(g));
  }

  async function handleAdd(name: string, calories: number) {
    try {
      const row = await addEntry(supabase, userId, name, calories);
      setEntries((prev) => [row, ...prev]);
    } catch (e: any) {
      setError(String(e.message ?? e));
    }
  }

  async function handleRemove(id: string) {
    const prev = entries;
    setEntries(entries.filter((e) => e.id !== id));
    try {
      await removeEntry(supabase, id);
    } catch (e: any) {
      setError(String(e.message ?? e));
      setEntries(prev);
    }
  }

  const total = entries.reduce((sum, e) => sum + e.calories, 0);

  return (
    <div className="mx-auto max-w-xl p-6 space-y-4">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Calorie Tracker</h1>
        <GoalInput goal={goal} onChange={updateGoal} />
      </header>

      <DailyTotal total={total} goal={goal} />
      <EntryForm onAdd={handleAdd} />
      <EntryList entries={entries} onRemove={handleRemove} />

      {error ? (
        <p className="text-sm text-red-600">{error}</p>
      ) : null}
    </div>
  );
}
```

- [ ] **Step 6: Verify build still passes**

Run: `npm run build`
Expected: succeeds, `dist/` regenerated.

- [ ] **Step 7: Commit**

```bash
git add src/components src/App.tsx
git commit -m "feat: calorie tracker UI (form, list, total, goal)"
```

---

## Task 6: README + deploy notes

**Files:**
- Create: `README.md`

- [ ] **Step 1: Create `README.md`**

```markdown
# Calorie Tracker

A workshop demo: a single-screen calorie tracker that logs foods + calories
against a daily goal, persists to Supabase, and ships to Vercel.

## Stack
- Vite + React + TypeScript + Tailwind
- Supabase Postgres (browser-side via anon key)
- Vercel (static hosting)

## Identity & privacy
This app uses an anonymous UUID stored in `localStorage` as the user identity.
Every row carries that UUID as `user_id`. RLS is enabled on the `entries`
table but the policy is open to the `anon` role — anyone with the anon key
could query all rows. The privacy guarantee is "opaque UUID, not real auth."

For a production app, swap in Supabase Auth and a policy keyed to `auth.uid()`.

## Local development
```sh
cp .env.example .env
# fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm install
npm run dev
```

## Tests
```sh
npm test
```

## Deploy

1. Create a Supabase project at https://supabase.com.
2. Open the SQL editor and run the contents of `supabase/schema.sql`.
3. Copy the project URL and the `anon` key from Project Settings → API.
4. Push this repo to GitHub.
5. Import the repo into Vercel. In the project settings, add env vars:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
6. Deploy. Vercel auto-detects Vite (`npm run build` → `dist/`).
```

- [ ] **Step 2: Commit**

```bash
git add README.md
git commit -m "docs: README with setup, privacy posture, and deploy steps"
```

---

## Self-Review Notes

- **Spec coverage:** schema (Task 2), identity (Task 3), CRUD (Task 4), all four components + App (Task 5), env + deploy + RLS posture (Task 2 + Task 6). Testing gates (TDD on `userId` and `entries`) match the spec.
- **Type consistency:** `Entry` is defined once in `src/lib/entries.ts` and imported everywhere. `listToday/addEntry/removeEntry` names match between test and implementation.
- **Local-day boundary:** computed in `App.tsx` via `startOfLocalDay()` and passed into `listToday` as `Date` — matches the spec's local-timezone requirement.
- **No placeholders:** every code block is complete; every command has expected output.
