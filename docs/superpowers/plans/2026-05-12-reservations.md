# Reservations Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A single-page hotel-style room reservation app where a guest browses hardcoded rooms, picks check-in/check-out dates, confirms a booking, and sees it in a "Your bookings" list. In-memory only.

**Architecture:** Pure-logic module (`lib/reservations.ts`) holds all booking rules and is fully unit-tested with Vitest. A small hook (`state/useReservations.ts`) owns the bookings array. Thin React components render and call the pure module — no business logic in JSX.

**Tech Stack:** Vite + React 19 + TypeScript + Tailwind 4 (already in the `playground/` scaffold). Vitest + jsdom for tests. No backend, no DB.

**Spec:** [`docs/superpowers/specs/2026-05-12-reservations-design.md`](../specs/2026-05-12-reservations-design.md)

---

## File Structure

Renaming the `playground/` scaffold to `reservations/`. Files created/modified:

- `reservations/package.json` — rename, add `test` script, add Vitest deps. Remove Express deps/scripts.
- `reservations/vite.config.ts` — drop the `/api` proxy.
- `reservations/vitest.config.ts` — **create**, jsdom env.
- `reservations/src/test-setup.ts` — **create**, imports `@testing-library/jest-dom`.
- `reservations/src/lib/types.ts` — **create**, `Room` and `Booking` types.
- `reservations/src/lib/rooms.ts` — **create**, hardcoded `ROOMS` constant.
- `reservations/src/lib/reservations.ts` — **create**, pure functions (`nightsBetween`, `hasOverlap`, `createBooking`).
- `reservations/src/lib/reservations.test.ts` — **create**, Vitest unit tests.
- `reservations/src/state/useReservations.ts` — **create**, React hook owning `bookings` state.
- `reservations/src/components/RoomCard.tsx` — **create**.
- `reservations/src/components/BookingModal.tsx` — **create**.
- `reservations/src/components/BookingsList.tsx` — **create**.
- `reservations/src/App.tsx` — **rewrite**, composes the page.
- `reservations/index.html` — change `<title>`.
- `reservations/server/` — **delete** (no backend).

Also delete: `reservations/dist/` if present (stale build artifact).

---

## Task 1: Rename scaffold to `reservations/` and strip the backend

**Files:**
- Rename: `playground/` → `reservations/`
- Modify: `reservations/package.json`
- Modify: `reservations/vite.config.ts`
- Modify: `reservations/index.html`
- Delete: `reservations/server/`, `reservations/dist/` (if present)

- [ ] **Step 1: Rename the folder**

Run from repo root:
```bash
git mv playground reservations
```

If `git mv` fails because some files are untracked, fall back to `mv playground reservations` then `git add -A reservations`.

- [ ] **Step 2: Remove server directory and stale build**

```bash
rm -rf reservations/server reservations/dist
```

- [ ] **Step 3: Rewrite `reservations/package.json`**

Replace the entire file with:

```json
{
  "name": "reservations",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "lint": "eslint .",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "@tailwindcss/vite": "^4.3.0",
    "react": "^19.2.6",
    "react-dom": "^19.2.6",
    "tailwindcss": "^4.3.0"
  },
  "devDependencies": {
    "@eslint/js": "^10.0.1",
    "@testing-library/jest-dom": "^6.6.3",
    "@testing-library/react": "^16.1.0",
    "@testing-library/user-event": "^14.5.2",
    "@types/node": "^24.12.3",
    "@types/react": "^19.2.14",
    "@types/react-dom": "^19.2.3",
    "@vitejs/plugin-react": "^6.0.1",
    "eslint": "^10.3.0",
    "eslint-plugin-react-hooks": "^7.1.1",
    "eslint-plugin-react-refresh": "^0.5.2",
    "globals": "^17.6.0",
    "jsdom": "^25.0.1",
    "typescript": "~6.0.2",
    "typescript-eslint": "^8.59.2",
    "vite": "^8.0.12",
    "vitest": "^2.1.8"
  }
}
```

- [ ] **Step 4: Strip the API proxy from `reservations/vite.config.ts`**

Replace the entire file with:

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

- [ ] **Step 5: Update the page title in `reservations/index.html`**

Change `<title>playground</title>` to `<title>Reservations</title>`.

- [ ] **Step 6: Install dependencies**

```bash
cd reservations
rm -rf node_modules package-lock.json
npm install
```

Expected: install completes with no errors. New `package-lock.json` written.

- [ ] **Step 7: Verify the dev server still boots**

```bash
cd reservations
npm run dev
```

Expected: Vite prints `Local: http://localhost:5173/`. Open it; the old placeholder page renders (status will show "down" — that's fine, we're replacing it). Kill the server.

- [ ] **Step 8: Commit**

```bash
cd /Users/nigelhaimsebastian/Sprout/Workshop
git add -A reservations
git rm -r --cached playground 2>/dev/null || true
git commit -m "chore(reservations): rename playground scaffold, drop Express backend"
```

---

## Task 2: Wire up Vitest

**Files:**
- Create: `reservations/vitest.config.ts`
- Create: `reservations/src/test-setup.ts`
- Modify: `reservations/tsconfig.app.json` (add vitest globals types)

- [ ] **Step 1: Create `reservations/vitest.config.ts`**

```ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test-setup.ts'],
  },
})
```

- [ ] **Step 2: Create `reservations/src/test-setup.ts`**

```ts
import '@testing-library/jest-dom'
```

- [ ] **Step 3: Update `reservations/tsconfig.app.json` types**

Read the file first. Inside `compilerOptions`, add (or extend) a `types` array:

```json
"types": ["vitest/globals", "@testing-library/jest-dom"]
```

If `types` already exists, merge — don't replace. If `compilerOptions` doesn't exist, this scaffold uses `tsconfig.app.json` for app code; just add the `types` line inside its `compilerOptions`.

- [ ] **Step 4: Add a smoke test to confirm Vitest runs**

Create `reservations/src/lib/smoke.test.ts`:

```ts
import { describe, it, expect } from 'vitest'

describe('smoke', () => {
  it('runs', () => {
    expect(1 + 1).toBe(2)
  })
})
```

- [ ] **Step 5: Run tests**

```bash
cd reservations
npm test
```

Expected: 1 passing test. If it fails, fix Vitest config before continuing.

- [ ] **Step 6: Delete the smoke test**

```bash
rm reservations/src/lib/smoke.test.ts
```

- [ ] **Step 7: Commit**

```bash
git add -A reservations
git commit -m "chore(reservations): add Vitest + jsdom test setup"
```

---

## Task 3: Define types and hardcoded rooms

**Files:**
- Create: `reservations/src/lib/types.ts`
- Create: `reservations/src/lib/rooms.ts`

- [ ] **Step 1: Create `reservations/src/lib/types.ts`**

```ts
export type Room = {
  id: string
  name: string
  description: string
  pricePerNight: number
  imageUrl: string
}

export type Booking = {
  id: string
  roomId: string
  checkIn: string  // YYYY-MM-DD
  checkOut: string // YYYY-MM-DD, strictly after checkIn
  totalPrice: number
}
```

- [ ] **Step 2: Create `reservations/src/lib/rooms.ts`**

```ts
import type { Room } from './types'

export const ROOMS: Room[] = [
  {
    id: 'aurora',
    name: 'Aurora Suite',
    description: 'Top-floor suite with floor-to-ceiling windows and a soaking tub.',
    pricePerNight: 320,
    imageUrl: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800&q=80',
  },
  {
    id: 'harbor',
    name: 'Harbor View King',
    description: 'King bed, private balcony overlooking the marina.',
    pricePerNight: 240,
    imageUrl: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800&q=80',
  },
  {
    id: 'garden',
    name: 'Garden Queen',
    description: 'Quiet ground-floor room opening onto the courtyard garden.',
    pricePerNight: 180,
    imageUrl: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800&q=80',
  },
  {
    id: 'loft',
    name: 'Studio Loft',
    description: 'Open-plan loft with a kitchenette — ideal for longer stays.',
    pricePerNight: 200,
    imageUrl: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80',
  },
]
```

- [ ] **Step 3: Confirm TypeScript is happy**

```bash
cd reservations
npx tsc -b --noEmit
```

Expected: no output (success). If `tsc` complains, fix before continuing.

- [ ] **Step 4: Commit**

```bash
git add reservations/src/lib/types.ts reservations/src/lib/rooms.ts
git commit -m "feat(reservations): add Room/Booking types and seed rooms"
```

---

## Task 4: TDD `nightsBetween`

**Files:**
- Create: `reservations/src/lib/reservations.test.ts`
- Create: `reservations/src/lib/reservations.ts`

- [ ] **Step 1: Write failing tests for `nightsBetween`**

Create `reservations/src/lib/reservations.test.ts`:

```ts
import { describe, it, expect } from 'vitest'
import { nightsBetween } from './reservations'

describe('nightsBetween', () => {
  it('returns the night count for a valid range', () => {
    expect(nightsBetween('2026-06-01', '2026-06-04')).toBe(3)
  })

  it('returns 1 for a one-night stay', () => {
    expect(nightsBetween('2026-06-01', '2026-06-02')).toBe(1)
  })

  it('returns 0 when checkIn equals checkOut', () => {
    expect(nightsBetween('2026-06-01', '2026-06-01')).toBe(0)
  })

  it('returns a negative number when checkOut is before checkIn', () => {
    expect(nightsBetween('2026-06-04', '2026-06-01')).toBe(-3)
  })
})
```

- [ ] **Step 2: Run tests and confirm they fail**

```bash
cd reservations
npm test
```

Expected: 4 failing tests, error like `nightsBetween is not exported` or module not found.

- [ ] **Step 3: Implement `nightsBetween`**

Create `reservations/src/lib/reservations.ts`:

```ts
const MS_PER_DAY = 1000 * 60 * 60 * 24

export function nightsBetween(checkIn: string, checkOut: string): number {
  const a = Date.parse(checkIn)
  const b = Date.parse(checkOut)
  return Math.round((b - a) / MS_PER_DAY)
}
```

- [ ] **Step 4: Run tests and confirm they pass**

```bash
npm test
```

Expected: 4 passing tests.

- [ ] **Step 5: Commit**

```bash
git add reservations/src/lib/reservations.ts reservations/src/lib/reservations.test.ts
git commit -m "feat(reservations): nightsBetween computes whole nights"
```

---

## Task 5: TDD `hasOverlap`

**Files:**
- Modify: `reservations/src/lib/reservations.test.ts`
- Modify: `reservations/src/lib/reservations.ts`

- [ ] **Step 1: Add failing tests for `hasOverlap`**

Append to `reservations/src/lib/reservations.test.ts`:

```ts
import { hasOverlap } from './reservations'
import type { Booking } from './types'

const booking = (overrides: Partial<Booking> = {}): Booking => ({
  id: 'b1',
  roomId: 'aurora',
  checkIn: '2026-06-10',
  checkOut: '2026-06-15',
  totalPrice: 1600,
  ...overrides,
})

describe('hasOverlap', () => {
  it('returns false when there are no bookings', () => {
    expect(hasOverlap([], 'aurora', '2026-06-10', '2026-06-12')).toBe(false)
  })

  it('returns true when the new range is fully inside an existing booking', () => {
    expect(hasOverlap([booking()], 'aurora', '2026-06-11', '2026-06-13')).toBe(true)
  })

  it('returns true when the new range overlaps the start of an existing booking', () => {
    expect(hasOverlap([booking()], 'aurora', '2026-06-08', '2026-06-12')).toBe(true)
  })

  it('returns true when the new range overlaps the end of an existing booking', () => {
    expect(hasOverlap([booking()], 'aurora', '2026-06-14', '2026-06-18')).toBe(true)
  })

  it('returns true when the new range fully contains an existing booking', () => {
    expect(hasOverlap([booking()], 'aurora', '2026-06-01', '2026-06-30')).toBe(true)
  })

  it('returns false when ranges are edge-adjacent (back-to-back)', () => {
    // existing ends 06-15; new starts 06-15 — same day is checkout/checkin, no overlap
    expect(hasOverlap([booking()], 'aurora', '2026-06-15', '2026-06-18')).toBe(false)
    expect(hasOverlap([booking()], 'aurora', '2026-06-05', '2026-06-10')).toBe(false)
  })

  it('returns false when the booking is for a different room', () => {
    expect(hasOverlap([booking()], 'harbor', '2026-06-11', '2026-06-13')).toBe(false)
  })
})
```

- [ ] **Step 2: Run tests and confirm `hasOverlap` tests fail**

```bash
npm test
```

Expected: previous 4 pass, new tests fail with `hasOverlap is not exported`.

- [ ] **Step 3: Implement `hasOverlap`**

Append to `reservations/src/lib/reservations.ts`:

```ts
import type { Booking } from './types'

export function hasOverlap(
  bookings: Booking[],
  roomId: string,
  checkIn: string,
  checkOut: string,
): boolean {
  return bookings.some(
    (b) => b.roomId === roomId && b.checkIn < checkOut && checkIn < b.checkOut,
  )
}
```

Note: ISO `YYYY-MM-DD` strings compare lexicographically the same way they compare chronologically, so string compare is safe here.

- [ ] **Step 4: Run tests and confirm all pass**

```bash
npm test
```

Expected: all tests passing.

- [ ] **Step 5: Commit**

```bash
git add reservations/src/lib/reservations.ts reservations/src/lib/reservations.test.ts
git commit -m "feat(reservations): hasOverlap with edge-adjacent allowed"
```

---

## Task 6: TDD `createBooking`

**Files:**
- Modify: `reservations/src/lib/reservations.test.ts`
- Modify: `reservations/src/lib/reservations.ts`

- [ ] **Step 1: Add failing tests for `createBooking`**

Append to `reservations/src/lib/reservations.test.ts`:

```ts
import { createBooking } from './reservations'
import { ROOMS } from './rooms'

describe('createBooking', () => {
  it('creates a booking with correct total price', () => {
    const result = createBooking(ROOMS, [], {
      roomId: 'aurora',
      checkIn: '2026-06-01',
      checkOut: '2026-06-04',
    })
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.booking.roomId).toBe('aurora')
    expect(result.booking.checkIn).toBe('2026-06-01')
    expect(result.booking.checkOut).toBe('2026-06-04')
    expect(result.booking.totalPrice).toBe(320 * 3)
    expect(result.booking.id).toBeTruthy()
  })

  it('rejects an unknown room', () => {
    const result = createBooking(ROOMS, [], {
      roomId: 'does-not-exist',
      checkIn: '2026-06-01',
      checkOut: '2026-06-04',
    })
    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.error).toMatch(/room/i)
  })

  it('rejects when checkOut equals checkIn', () => {
    const result = createBooking(ROOMS, [], {
      roomId: 'aurora',
      checkIn: '2026-06-01',
      checkOut: '2026-06-01',
    })
    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.error).toMatch(/after/i)
  })

  it('rejects when checkOut is before checkIn', () => {
    const result = createBooking(ROOMS, [], {
      roomId: 'aurora',
      checkIn: '2026-06-04',
      checkOut: '2026-06-01',
    })
    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.error).toMatch(/after/i)
  })

  it('rejects when the room is already booked on overlapping dates', () => {
    const existing: Booking = {
      id: 'b1',
      roomId: 'aurora',
      checkIn: '2026-06-10',
      checkOut: '2026-06-15',
      totalPrice: 1600,
    }
    const result = createBooking(ROOMS, [existing], {
      roomId: 'aurora',
      checkIn: '2026-06-12',
      checkOut: '2026-06-14',
    })
    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.error).toMatch(/already booked/i)
  })

  it('allows a booking on the same room for non-overlapping dates', () => {
    const existing: Booking = {
      id: 'b1',
      roomId: 'aurora',
      checkIn: '2026-06-10',
      checkOut: '2026-06-15',
      totalPrice: 1600,
    }
    const result = createBooking(ROOMS, [existing], {
      roomId: 'aurora',
      checkIn: '2026-06-15',
      checkOut: '2026-06-18',
    })
    expect(result.ok).toBe(true)
  })
})
```

- [ ] **Step 2: Run tests and confirm `createBooking` tests fail**

```bash
npm test
```

Expected: prior tests pass, new tests fail with `createBooking is not exported`.

- [ ] **Step 3: Implement `createBooking`**

Append to `reservations/src/lib/reservations.ts`:

```ts
import type { Room } from './types'

export type CreateBookingInput = {
  roomId: string
  checkIn: string
  checkOut: string
}

export type CreateBookingResult =
  | { ok: true; booking: Booking }
  | { ok: false; error: string }

export function createBooking(
  rooms: Room[],
  bookings: Booking[],
  input: CreateBookingInput,
): CreateBookingResult {
  const room = rooms.find((r) => r.id === input.roomId)
  if (!room) {
    return { ok: false, error: 'Room not found.' }
  }

  const nights = nightsBetween(input.checkIn, input.checkOut)
  if (nights <= 0) {
    return { ok: false, error: 'Check-out must be after check-in.' }
  }

  if (hasOverlap(bookings, input.roomId, input.checkIn, input.checkOut)) {
    return { ok: false, error: 'This room is already booked for those dates.' }
  }

  return {
    ok: true,
    booking: {
      id: crypto.randomUUID(),
      roomId: room.id,
      checkIn: input.checkIn,
      checkOut: input.checkOut,
      totalPrice: nights * room.pricePerNight,
    },
  }
}
```

- [ ] **Step 4: Run tests and confirm all pass**

```bash
npm test
```

Expected: all tests passing.

- [ ] **Step 5: Commit**

```bash
git add reservations/src/lib/reservations.ts reservations/src/lib/reservations.test.ts
git commit -m "feat(reservations): createBooking with validation and overlap check"
```

---

## Task 7: `useReservations` hook

**Files:**
- Create: `reservations/src/state/useReservations.ts`

This is glue around `useState`. We skip the TDD loop for this one — it adds no logic worth testing in isolation; the component-level smoke test in Task 11 covers it end-to-end.

- [ ] **Step 1: Create the hook**

```ts
import { useState, useCallback } from 'react'
import type { Booking } from '../lib/types'

export function useReservations() {
  const [bookings, setBookings] = useState<Booking[]>([])

  const addBooking = useCallback((booking: Booking) => {
    setBookings((prev) => [...prev, booking])
  }, [])

  return { bookings, addBooking }
}
```

- [ ] **Step 2: Type-check**

```bash
cd reservations
npx tsc -b --noEmit
```

Expected: no output.

- [ ] **Step 3: Commit**

```bash
git add reservations/src/state/useReservations.ts
git commit -m "feat(reservations): useReservations hook owns bookings state"
```

---

## Task 8: `RoomCard` component

**Files:**
- Create: `reservations/src/components/RoomCard.tsx`

- [ ] **Step 1: Create the component**

```tsx
import type { Room } from '../lib/types'

type Props = {
  room: Room
  onBook: (room: Room) => void
}

export function RoomCard({ room, onBook }: Props) {
  return (
    <article className="flex flex-col rounded-2xl bg-white shadow-sm overflow-hidden">
      <img
        src={room.imageUrl}
        alt={room.name}
        className="h-48 w-full object-cover"
      />
      <div className="flex flex-col gap-2 p-4 flex-1">
        <h3 className="text-lg font-semibold text-slate-900">{room.name}</h3>
        <p className="text-sm text-slate-600 flex-1">{room.description}</p>
        <div className="flex items-center justify-between pt-2">
          <span className="text-slate-900 font-medium">
            ${room.pricePerNight}
            <span className="text-slate-500 font-normal"> / night</span>
          </span>
          <button
            type="button"
            onClick={() => onBook(room)}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Book
          </button>
        </div>
      </div>
    </article>
  )
}
```

- [ ] **Step 2: Type-check**

```bash
cd reservations
npx tsc -b --noEmit
```

Expected: no output.

- [ ] **Step 3: Commit**

```bash
git add reservations/src/components/RoomCard.tsx
git commit -m "feat(reservations): RoomCard component"
```

---

## Task 9: `BookingModal` component

**Files:**
- Create: `reservations/src/components/BookingModal.tsx`

- [ ] **Step 1: Create the component**

```tsx
import { useState } from 'react'
import type { Room, Booking } from '../lib/types'
import { ROOMS } from '../lib/rooms'
import { createBooking, nightsBetween } from '../lib/reservations'

type Props = {
  room: Room
  bookings: Booking[]
  onConfirm: (booking: Booking) => void
  onClose: () => void
}

export function BookingModal({ room, bookings, onConfirm, onClose }: Props) {
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [error, setError] = useState<string | null>(null)

  const nights =
    checkIn && checkOut ? Math.max(0, nightsBetween(checkIn, checkOut)) : 0
  const total = nights * room.pricePerNight

  function handleConfirm() {
    setError(null)
    const result = createBooking(ROOMS, bookings, {
      roomId: room.id,
      checkIn,
      checkOut,
    })
    if (!result.ok) {
      setError(result.error)
      return
    }
    onConfirm(result.booking)
  }

  return (
    <div
      className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-10"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl w-full max-w-md p-6 space-y-4 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">{room.name}</h2>
            <p className="text-sm text-slate-600">
              ${room.pricePerNight} / night
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col text-sm text-slate-700">
            Check-in
            <input
              type="date"
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              className="mt-1 rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>
          <label className="flex flex-col text-sm text-slate-700">
            Check-out
            <input
              type="date"
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="mt-1 rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>
        </div>

        <p className="text-sm text-slate-700">
          {nights > 0
            ? `${nights} night${nights === 1 ? '' : 's'} × $${room.pricePerNight} = $${total}`
            : 'Pick check-in and check-out dates.'}
        </p>

        {error && (
          <p className="text-sm text-red-600" role="alert">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={handleConfirm}
          disabled={!checkIn || !checkOut}
          className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:bg-slate-300"
        >
          Confirm booking
        </button>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Type-check**

```bash
cd reservations
npx tsc -b --noEmit
```

Expected: no output.

- [ ] **Step 3: Commit**

```bash
git add reservations/src/components/BookingModal.tsx
git commit -m "feat(reservations): BookingModal with inline validation"
```

---

## Task 10: `BookingsList` component

**Files:**
- Create: `reservations/src/components/BookingsList.tsx`

- [ ] **Step 1: Create the component**

```tsx
import type { Booking, Room } from '../lib/types'

type Props = {
  bookings: Booking[]
  rooms: Room[]
}

export function BookingsList({ bookings, rooms }: Props) {
  if (bookings.length === 0) {
    return (
      <p className="text-sm text-slate-500 italic">No bookings yet.</p>
    )
  }

  return (
    <ul className="divide-y divide-slate-200 rounded-2xl bg-white shadow-sm">
      {bookings.map((b) => {
        const room = rooms.find((r) => r.id === b.roomId)
        return (
          <li key={b.id} className="flex items-center justify-between p-4">
            <div>
              <p className="font-medium text-slate-900">
                {room?.name ?? b.roomId}
              </p>
              <p className="text-sm text-slate-600">
                {b.checkIn} → {b.checkOut}
              </p>
            </div>
            <p className="font-medium text-slate-900">${b.totalPrice}</p>
          </li>
        )
      })}
    </ul>
  )
}
```

- [ ] **Step 2: Type-check**

```bash
cd reservations
npx tsc -b --noEmit
```

Expected: no output.

- [ ] **Step 3: Commit**

```bash
git add reservations/src/components/BookingsList.tsx
git commit -m "feat(reservations): BookingsList with empty state"
```

---

## Task 11: Compose `App.tsx`

**Files:**
- Rewrite: `reservations/src/App.tsx`

- [ ] **Step 1: Replace `App.tsx` entirely**

```tsx
import { useState } from 'react'
import { ROOMS } from './lib/rooms'
import type { Room, Booking } from './lib/types'
import { useReservations } from './state/useReservations'
import { RoomCard } from './components/RoomCard'
import { BookingModal } from './components/BookingModal'
import { BookingsList } from './components/BookingsList'

export default function App() {
  const { bookings, addBooking } = useReservations()
  const [selected, setSelected] = useState<Room | null>(null)

  function handleConfirm(booking: Booking) {
    addBooking(booking)
    setSelected(null)
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-5xl px-4 py-10 space-y-10">
        <header>
          <h1 className="text-3xl font-semibold">Reservations</h1>
          <p className="text-slate-600">Pick a room and choose your dates.</p>
        </header>

        <section className="space-y-4">
          <h2 className="text-xl font-medium">Rooms</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {ROOMS.map((room) => (
              <RoomCard key={room.id} room={room} onBook={setSelected} />
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-medium">Your bookings</h2>
          <BookingsList bookings={bookings} rooms={ROOMS} />
        </section>
      </div>

      {selected && (
        <BookingModal
          room={selected}
          bookings={bookings}
          onConfirm={handleConfirm}
          onClose={() => setSelected(null)}
        />
      )}
    </main>
  )
}
```

- [ ] **Step 2: Type-check + lint**

```bash
cd reservations
npx tsc -b --noEmit
npm run lint
```

Expected: no errors.

- [ ] **Step 3: Run the dev server and walk through the flow**

```bash
cd reservations
npm run dev
```

Open `http://localhost:5173/`. Verify:
- 4 room cards render with images.
- Clicking "Book" on a card opens the modal.
- With no dates picked, "Confirm booking" is disabled.
- Picking checkOut equal to checkIn shows "Check-out must be after check-in."
- A valid booking adds an entry to "Your bookings" and closes the modal.
- Booking the same room with overlapping dates shows "This room is already booked for those dates."
- Booking a different room on the same dates works.
- Edge-adjacent: booking room X for `06-01 → 06-05` then `06-05 → 06-08` both succeed.

Kill the server.

- [ ] **Step 4: Commit**

```bash
git add reservations/src/App.tsx
git commit -m "feat(reservations): compose App with rooms, modal, and bookings list"
```

---

## Task 12: Final verification

- [ ] **Step 1: All tests pass**

```bash
cd reservations
npm test
```

Expected: all tests passing, zero failures.

- [ ] **Step 2: Build succeeds**

```bash
npm run build
```

Expected: build completes, `dist/` written, no TypeScript errors.

- [ ] **Step 3: Lint clean**

```bash
npm run lint
```

Expected: no errors.

- [ ] **Step 4: Dev demo dry-run**

```bash
npm run dev
```

Repeat the manual checks from Task 11 Step 3. If anything is off, fix and re-verify before claiming done.

---

## Out of scope (do NOT add)

Per the spec, do not add: auth, payment, guest counts, room search/filter, edit/cancel bookings, persistence (localStorage/DB/backend), deployment config. If a step here implies one of those, stop and re-read the spec.
