# Esports Practice Journal Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Vite/React/TS/Tailwind single-page app where an esports player logs structured practice sessions and scans recent entries. In-memory, seeded, demo-only.

**Architecture:** One screen. Pure `sessions` lib (TDD'd) + a tiny `useSessions` hook + three components (form, list, card) wired in `App.tsx`. No global store, no persistence, no router.

**Tech Stack:** Vite, React 18, TypeScript, Tailwind CSS v4, Vitest + React Testing Library.

**Spec:** `docs/superpowers/specs/2026-05-12-esports-journal-design.md`

---

## Task 1: Scaffold the Vite project

**Files:**
- Create: `journal/` (whole folder via `npm create vite`)
- Create: `journal/src/index.css` (overwrite default)
- Create: `journal/vite.config.ts` (modify to add Tailwind plugin and Vitest)

- [ ] **Step 1: Scaffold Vite + React + TS**

Run from the repo root:

```bash
npm create vite@latest journal -- --template react-ts
cd journal
npm install
```

Expected: `journal/` directory exists with default Vite template.

- [ ] **Step 2: Install Tailwind v4, Vitest, and Testing Library**

Run from `journal/`:

```bash
npm install tailwindcss @tailwindcss/vite
npm install -D vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

- [ ] **Step 3: Wire Tailwind and Vitest into `vite.config.ts`**

Overwrite `journal/vite.config.ts`:

```ts
/// <reference types="vitest" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/test-setup.ts",
  },
});
```

- [ ] **Step 4: Replace `src/index.css` with Tailwind import**

Overwrite `journal/src/index.css`:

```css
@import "tailwindcss";

html, body, #root { height: 100%; }
body { @apply bg-zinc-950 text-zinc-100 antialiased; }
```

- [ ] **Step 5: Create test setup file**

Create `journal/src/test-setup.ts`:

```ts
import "@testing-library/jest-dom";
```

- [ ] **Step 6: Add test script to `package.json`**

In `journal/package.json`, add to `"scripts"`:

```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Step 7: Verify scaffold runs**

Run from `journal/`:

```bash
npm run dev
```

Expected: Vite dev server starts on `http://localhost:5173` and shows the default Vite + React page (briefly — we'll replace it). Stop the server.

```bash
npm run test
```

Expected: vitest runs with "No test files found" or similar (no error).

- [ ] **Step 8: Commit**

```bash
git add journal/
git commit -m "feat(journal): scaffold vite + react + ts + tailwind + vitest"
```

---

## Task 2: Define types and constants

**Files:**
- Create: `journal/src/lib/types.ts`

- [ ] **Step 1: Write the file**

Create `journal/src/lib/types.ts`:

```ts
export const GAMES = [
  "Valorant",
  "League of Legends",
  "CS2",
  "Dota 2",
  "Rocket League",
  "Other",
] as const;
export type Game = (typeof GAMES)[number];

export const MOODS = ["Locked in", "Solid", "Flat", "Tilted"] as const;
export type Mood = (typeof MOODS)[number];

export const FOCUS_AREAS = [
  "Aim",
  "Positioning",
  "Comms",
  "Macro",
  "Mental",
  "VOD review",
  "Warmup",
  "Other",
] as const;
export type FocusArea = (typeof FOCUS_AREAS)[number];

export type Session = {
  id: string;
  date: string; // YYYY-MM-DD
  game: Game;
  rank: string;
  sessionMinutes: number;
  mood: Mood;
  focusAreas: FocusArea[];
  notes: string;
};

export type NewSessionInput = {
  date?: string;
  game: Game;
  rank?: string;
  sessionMinutes: number;
  mood?: Mood;
  focusAreas?: FocusArea[];
  notes: string;
};
```

- [ ] **Step 2: Commit**

```bash
git add journal/src/lib/types.ts
git commit -m "feat(journal): session types and enum constants"
```

---

## Task 3: TDD `createSession`

**Files:**
- Create: `journal/src/lib/sessions.test.ts`
- Create: `journal/src/lib/sessions.ts`

- [ ] **Step 1: Write the failing test**

Create `journal/src/lib/sessions.test.ts`:

```ts
import { describe, it, expect } from "vitest";
import { createSession } from "./sessions";

describe("createSession", () => {
  it("returns a well-formed Session with provided fields", () => {
    const s = createSession({
      date: "2026-05-12",
      game: "Valorant",
      rank: "Diamond 2",
      sessionMinutes: 90,
      mood: "Locked in",
      focusAreas: ["Aim", "Comms"],
      notes: "Warmed up with aim trainer, then comp.",
    });

    expect(s.id).toMatch(/.+/);
    expect(s.date).toBe("2026-05-12");
    expect(s.game).toBe("Valorant");
    expect(s.rank).toBe("Diamond 2");
    expect(s.sessionMinutes).toBe(90);
    expect(s.mood).toBe("Locked in");
    expect(s.focusAreas).toEqual(["Aim", "Comms"]);
    expect(s.notes).toContain("aim trainer");
  });

  it("fills defaults when optional fields are omitted", () => {
    const s = createSession({
      game: "CS2",
      sessionMinutes: 45,
      notes: "Quick session.",
    });

    expect(s.id).toMatch(/.+/);
    expect(s.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(s.rank).toBe("");
    expect(s.mood).toBe("Solid");
    expect(s.focusAreas).toEqual([]);
  });
});
```

- [ ] **Step 2: Run the test — expect failure**

```bash
npm run test
```

Expected: FAIL — `Cannot find module './sessions'` or `createSession is not a function`.

- [ ] **Step 3: Implement `createSession`**

Create `journal/src/lib/sessions.ts`:

```ts
import type { NewSessionInput, Session } from "./types";

const todayISO = (): string => {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

export const createSession = (input: NewSessionInput): Session => ({
  id: crypto.randomUUID(),
  date: input.date ?? todayISO(),
  game: input.game,
  rank: input.rank ?? "",
  sessionMinutes: input.sessionMinutes,
  mood: input.mood ?? "Solid",
  focusAreas: input.focusAreas ?? [],
  notes: input.notes,
});
```

- [ ] **Step 4: Run the test — expect pass**

```bash
npm run test
```

Expected: PASS (2 tests).

- [ ] **Step 5: Commit**

```bash
git add journal/src/lib/sessions.ts journal/src/lib/sessions.test.ts
git commit -m "feat(journal): createSession with defaults"
```

---

## Task 4: TDD `listSessions` (sort newest first)

**Files:**
- Modify: `journal/src/lib/sessions.test.ts`
- Modify: `journal/src/lib/sessions.ts`

- [ ] **Step 1: Append the failing test**

Append to `journal/src/lib/sessions.test.ts`:

```ts
import { listSessions } from "./sessions";

describe("listSessions", () => {
  it("sorts by date descending (newest first)", () => {
    const sessions = [
      createSession({ date: "2026-05-10", game: "CS2", sessionMinutes: 30, notes: "a" }),
      createSession({ date: "2026-05-12", game: "CS2", sessionMinutes: 30, notes: "b" }),
      createSession({ date: "2026-05-11", game: "CS2", sessionMinutes: 30, notes: "c" }),
    ];
    const sorted = listSessions(sessions);
    expect(sorted.map((s) => s.date)).toEqual(["2026-05-12", "2026-05-11", "2026-05-10"]);
  });

  it("does not mutate the input array", () => {
    const sessions = [
      createSession({ date: "2026-05-10", game: "CS2", sessionMinutes: 30, notes: "a" }),
      createSession({ date: "2026-05-12", game: "CS2", sessionMinutes: 30, notes: "b" }),
    ];
    const before = sessions.map((s) => s.date);
    listSessions(sessions);
    expect(sessions.map((s) => s.date)).toEqual(before);
  });
});
```

- [ ] **Step 2: Run — expect failure**

```bash
npm run test
```

Expected: FAIL — `listSessions is not exported`.

- [ ] **Step 3: Implement `listSessions`**

Append to `journal/src/lib/sessions.ts`:

```ts
export const listSessions = (sessions: Session[]): Session[] =>
  [...sessions].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
```

- [ ] **Step 4: Run — expect pass**

```bash
npm run test
```

Expected: PASS (4 tests).

- [ ] **Step 5: Commit**

```bash
git add journal/src/lib/sessions.ts journal/src/lib/sessions.test.ts
git commit -m "feat(journal): listSessions sorts newest first"
```

---

## Task 5: TDD `seedSessions`

**Files:**
- Modify: `journal/src/lib/sessions.test.ts`
- Modify: `journal/src/lib/sessions.ts`

- [ ] **Step 1: Append the failing test**

Append to `journal/src/lib/sessions.test.ts`:

```ts
import { seedSessions } from "./sessions";

describe("seedSessions", () => {
  it("returns at least 2 sample entries with valid shapes", () => {
    const seeds = seedSessions();
    expect(seeds.length).toBeGreaterThanOrEqual(2);
    for (const s of seeds) {
      expect(s.id).toMatch(/.+/);
      expect(s.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(s.notes.length).toBeGreaterThan(0);
      expect(s.sessionMinutes).toBeGreaterThan(0);
    }
  });
});
```

- [ ] **Step 2: Run — expect failure**

```bash
npm run test
```

Expected: FAIL — `seedSessions is not exported`.

- [ ] **Step 3: Implement `seedSessions`**

Append to `journal/src/lib/sessions.ts`:

```ts
export const seedSessions = (): Session[] => [
  createSession({
    date: "2026-05-10",
    game: "Valorant",
    rank: "Immortal 1",
    sessionMinutes: 120,
    mood: "Locked in",
    focusAreas: ["Aim", "Comms"],
    notes:
      "Aim trainer 15m, then 4 comp games. Comms were sharp — keep calling enemy economy after each round.",
  }),
  createSession({
    date: "2026-05-11",
    game: "League of Legends",
    rank: "Diamond 2",
    sessionMinutes: 90,
    mood: "Flat",
    focusAreas: ["Macro", "VOD review"],
    notes:
      "Watched 2 VODs of jungle pathing. Solo queue felt slow — need to ping objectives 10s earlier.",
  }),
  createSession({
    date: "2026-05-12",
    game: "CS2",
    rank: "Faceit 9",
    sessionMinutes: 75,
    mood: "Tilted",
    focusAreas: ["Mental", "Positioning"],
    notes:
      "Lost 3 in a row on Mirage. Forcing entry too often — slow it down, hold for utility.",
  }),
];
```

- [ ] **Step 4: Run — expect pass**

```bash
npm run test
```

Expected: PASS (5 tests).

- [ ] **Step 5: Commit**

```bash
git add journal/src/lib/sessions.ts journal/src/lib/sessions.test.ts
git commit -m "feat(journal): seedSessions with sample entries"
```

---

## Task 6: `useSessions` hook

**Files:**
- Create: `journal/src/state/useSessions.ts`

This is a thin wrapper over `useState` — no separate test; the smoke test in Task 10 covers it.

- [ ] **Step 1: Write the hook**

Create `journal/src/state/useSessions.ts`:

```ts
import { useState } from "react";
import type { NewSessionInput, Session } from "../lib/types";
import { createSession, listSessions, seedSessions } from "../lib/sessions";

export const useSessions = () => {
  const [sessions, setSessions] = useState<Session[]>(() => seedSessions());

  const addSession = (input: NewSessionInput) => {
    setSessions((prev) => [createSession(input), ...prev]);
  };

  return { sessions: listSessions(sessions), addSession };
};
```

- [ ] **Step 2: Commit**

```bash
git add journal/src/state/useSessions.ts
git commit -m "feat(journal): useSessions hook over in-memory store"
```

---

## Task 7: `SessionCard` component

**Files:**
- Create: `journal/src/components/SessionCard.tsx`

- [ ] **Step 1: Write the component**

Create `journal/src/components/SessionCard.tsx`:

```tsx
import { useState } from "react";
import type { Session } from "../lib/types";

const moodTone: Record<Session["mood"], string> = {
  "Locked in": "bg-emerald-500/20 text-emerald-300",
  Solid: "bg-sky-500/20 text-sky-300",
  Flat: "bg-zinc-500/20 text-zinc-300",
  Tilted: "bg-rose-500/20 text-rose-300",
};

type Props = { session: Session };

export const SessionCard = ({ session }: Props) => {
  const [open, setOpen] = useState(false);

  return (
    <button
      type="button"
      onClick={() => setOpen((v) => !v)}
      className="w-full text-left rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 hover:border-zinc-700 transition"
    >
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="text-sm text-zinc-400">{session.date}</span>
        <span className="font-semibold">{session.game}</span>
        {session.rank && (
          <span className="text-sm text-zinc-400">{session.rank}</span>
        )}
        <span className="ml-auto text-sm text-zinc-400">
          {session.sessionMinutes} min
        </span>
        <span
          className={`px-2 py-0.5 text-xs rounded-full ${moodTone[session.mood]}`}
        >
          {session.mood}
        </span>
      </div>

      {session.focusAreas.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {session.focusAreas.map((f) => (
            <span
              key={f}
              className="px-2 py-0.5 text-xs rounded-md bg-zinc-800 text-zinc-300"
            >
              {f}
            </span>
          ))}
        </div>
      )}

      <p
        className={`mt-3 text-sm text-zinc-200 whitespace-pre-wrap ${
          open ? "" : "line-clamp-2"
        }`}
      >
        {session.notes}
      </p>
    </button>
  );
};
```

- [ ] **Step 2: Commit**

```bash
git add journal/src/components/SessionCard.tsx
git commit -m "feat(journal): SessionCard with expand-on-click"
```

---

## Task 8: `SessionList` component

**Files:**
- Create: `journal/src/components/SessionList.tsx`

- [ ] **Step 1: Write the component**

Create `journal/src/components/SessionList.tsx`:

```tsx
import type { Session } from "../lib/types";
import { SessionCard } from "./SessionCard";

type Props = { sessions: Session[] };

export const SessionList = ({ sessions }: Props) => {
  if (sessions.length === 0) {
    return (
      <p className="text-zinc-400 text-sm">
        No sessions yet. Log your first practice.
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-3">
      {sessions.map((s) => (
        <SessionCard key={s.id} session={s} />
      ))}
    </div>
  );
};
```

- [ ] **Step 2: Commit**

```bash
git add journal/src/components/SessionList.tsx
git commit -m "feat(journal): SessionList renders cards"
```

---

## Task 9: `SessionForm` component

**Files:**
- Create: `journal/src/components/SessionForm.tsx`

- [ ] **Step 1: Write the component**

Create `journal/src/components/SessionForm.tsx`:

```tsx
import { useState } from "react";
import type {
  FocusArea,
  Game,
  Mood,
  NewSessionInput,
} from "../lib/types";
import { FOCUS_AREAS, GAMES, MOODS } from "../lib/types";

type Props = {
  onSubmit: (input: NewSessionInput) => void;
  onCancel: () => void;
};

const todayISO = () => new Date().toISOString().slice(0, 10);

export const SessionForm = ({ onSubmit, onCancel }: Props) => {
  const [date, setDate] = useState(todayISO());
  const [game, setGame] = useState<Game>("Valorant");
  const [rank, setRank] = useState("");
  const [sessionMinutes, setSessionMinutes] = useState<number | "">(60);
  const [mood, setMood] = useState<Mood>("Solid");
  const [focusAreas, setFocusAreas] = useState<FocusArea[]>([]);
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const toggleFocus = (f: FocusArea) =>
    setFocusAreas((prev) =>
      prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f]
    );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    const mins = typeof sessionMinutes === "number" ? sessionMinutes : 0;
    if (mins <= 0) next.sessionMinutes = "Must be greater than 0.";
    if (!notes.trim()) next.notes = "Add a short note about the session.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    onSubmit({
      date,
      game,
      rank: rank.trim(),
      sessionMinutes: mins,
      mood,
      focusAreas,
      notes: notes.trim(),
    });
  };

  const fieldClass =
    "w-full rounded-md bg-zinc-900 border border-zinc-800 px-3 py-2 text-sm focus:outline-none focus:border-zinc-600";
  const labelClass = "block text-xs font-medium text-zinc-400 mb-1";

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 flex flex-col gap-3"
    >
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={fieldClass}
          />
        </div>
        <div>
          <label className={labelClass}>Game</label>
          <select
            value={game}
            onChange={(e) => setGame(e.target.value as Game)}
            className={fieldClass}
          >
            {GAMES.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass}>Rank</label>
          <input
            type="text"
            value={rank}
            onChange={(e) => setRank(e.target.value)}
            placeholder="e.g. Diamond 2"
            className={fieldClass}
          />
        </div>
        <div>
          <label className={labelClass}>Session minutes</label>
          <input
            type="number"
            min={1}
            value={sessionMinutes}
            onChange={(e) =>
              setSessionMinutes(e.target.value === "" ? "" : Number(e.target.value))
            }
            className={fieldClass}
          />
          {errors.sessionMinutes && (
            <p className="mt-1 text-xs text-rose-400">{errors.sessionMinutes}</p>
          )}
        </div>
      </div>

      <div>
        <label className={labelClass}>Mood</label>
        <div className="flex flex-wrap gap-2">
          {MOODS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMood(m)}
              className={`px-3 py-1 text-xs rounded-full border ${
                mood === m
                  ? "border-zinc-300 bg-zinc-200 text-zinc-900"
                  : "border-zinc-700 text-zinc-300 hover:border-zinc-500"
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className={labelClass}>Focus areas</label>
        <div className="flex flex-wrap gap-2">
          {FOCUS_AREAS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => toggleFocus(f)}
              className={`px-3 py-1 text-xs rounded-full border ${
                focusAreas.includes(f)
                  ? "border-emerald-400 bg-emerald-500/10 text-emerald-300"
                  : "border-zinc-700 text-zinc-300 hover:border-zinc-500"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className={labelClass}>Notes</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={4}
          placeholder="What worked, what didn't, what to fix tomorrow."
          className={fieldClass}
        />
        {errors.notes && (
          <p className="mt-1 text-xs text-rose-400">{errors.notes}</p>
        )}
      </div>

      <div className="flex gap-2 justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="px-3 py-1.5 text-sm rounded-md text-zinc-300 hover:text-zinc-100"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-3 py-1.5 text-sm rounded-md bg-emerald-500 text-zinc-950 font-medium hover:bg-emerald-400"
        >
          Log session
        </button>
      </div>
    </form>
  );
};
```

- [ ] **Step 2: Commit**

```bash
git add journal/src/components/SessionForm.tsx
git commit -m "feat(journal): SessionForm with validation"
```

---

## Task 10: Wire up `App.tsx`

**Files:**
- Modify: `journal/src/App.tsx` (overwrite)
- Delete: `journal/src/App.css` (no longer used)

- [ ] **Step 1: Overwrite `App.tsx`**

Overwrite `journal/src/App.tsx`:

```tsx
import { useState } from "react";
import { useSessions } from "./state/useSessions";
import { SessionList } from "./components/SessionList";
import { SessionForm } from "./components/SessionForm";

const App = () => {
  const { sessions, addSession } = useSessions();
  const [showForm, setShowForm] = useState(false);

  return (
    <div className="min-h-screen">
      <div className="max-w-2xl mx-auto px-4 py-8 flex flex-col gap-6">
        <header className="flex items-baseline justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Practice Journal
            </h1>
            <p className="text-sm text-zinc-400">
              Log a session. Spot patterns. Get better.
            </p>
          </div>
          {!showForm && (
            <button
              onClick={() => setShowForm(true)}
              className="px-3 py-1.5 text-sm rounded-md bg-emerald-500 text-zinc-950 font-medium hover:bg-emerald-400"
            >
              New session
            </button>
          )}
        </header>

        {showForm && (
          <SessionForm
            onSubmit={(input) => {
              addSession(input);
              setShowForm(false);
            }}
            onCancel={() => setShowForm(false)}
          />
        )}

        <SessionList sessions={sessions} />
      </div>
    </div>
  );
};

export default App;
```

- [ ] **Step 2: Remove unused `App.css`**

```bash
rm journal/src/App.css
```

- [ ] **Step 3: Commit**

```bash
git add -A journal/src/App.tsx journal/src/App.css
git commit -m "feat(journal): wire app shell with form and list"
```

---

## Task 11: Smoke test the rendered app

**Files:**
- Create: `journal/src/App.test.tsx`

- [ ] **Step 1: Write the failing test**

Create `journal/src/App.test.tsx`:

```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import App from "./App";

describe("<App />", () => {
  it("renders the header and at least one seeded session", () => {
    render(<App />);
    expect(screen.getByRole("heading", { name: /practice journal/i })).toBeInTheDocument();
    expect(screen.getAllByText(/Valorant|League of Legends|CS2/i).length).toBeGreaterThan(0);
  });

  it("shows the New session button by default", () => {
    render(<App />);
    expect(screen.getByRole("button", { name: /new session/i })).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run — expect pass**

```bash
npm run test
```

Expected: PASS (all 7 tests). If it fails because of missing types for `vitest/globals`, add `"types": ["vitest/globals", "@testing-library/jest-dom"]` to `journal/tsconfig.app.json`'s `compilerOptions`.

- [ ] **Step 3: Commit**

```bash
git add journal/src/App.test.tsx
git commit -m "test(journal): smoke test for App shell"
```

---

## Task 12: Final verification

- [ ] **Step 1: Run the full test suite**

```bash
cd journal && npm run test
```

Expected: All tests pass.

- [ ] **Step 2: Start the dev server**

```bash
cd journal && npm run dev
```

Expected: Server starts on `http://localhost:5173`.

- [ ] **Step 3: Manual browser check**

Open `http://localhost:5173`. Verify:
- Header "Practice Journal" visible.
- 3 seeded session cards visible, newest (2026-05-12 CS2 Tilted) first.
- Clicking a card expands the notes.
- Clicking **New session** opens the form.
- Submitting an empty/invalid form shows validation errors.
- Submitting a valid form closes the form and prepends the new entry to the list.

Stop the server when done.

- [ ] **Step 4: No commit needed**

Verification produces no code changes.
