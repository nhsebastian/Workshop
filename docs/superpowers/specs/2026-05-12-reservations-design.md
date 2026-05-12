# Reservations — Design Spec

**Date:** 2026-05-12
**Status:** Approved for planning

## Outcome

A guest browses a small list of hardcoded rooms, picks check-in/check-out dates, and confirms a booking. The booking appears in a "Your bookings" list on the same page. Refresh wipes state. Single page, single user, no auth.

## Stack

- Vite + React + TypeScript + Tailwind (the workshop default stack).
- No backend, no database. All state lives in React.
- Project lives at `reservations/` — created by renaming the `playground/` scaffold.

## Screens

One page, no router. Three regions stacked top-to-bottom:

1. **Room list** — responsive card grid. Each card shows a photo, name, short description, price per night, and a "Book" button.
2. **Booking modal** — opens when a card's "Book" button is clicked. Contains the selected room's summary, two native `<input type="date">` fields for check-in and check-out, a live "N nights × $price = total" line, and a "Confirm booking" button. Errors render inline above the button.
3. **Your bookings** — list below the grid. Each entry shows room name, dates, and total. Empty state ("No bookings yet.") when empty.

## Data model

```ts
type Room = {
  id: string;
  name: string;
  description: string;
  pricePerNight: number; // whole dollars
  imageUrl: string;
};

type Booking = {
  id: string;          // generated, e.g. crypto.randomUUID()
  roomId: string;
  checkIn: string;     // ISO date, YYYY-MM-DD
  checkOut: string;    // ISO date, YYYY-MM-DD, strictly after checkIn
  totalPrice: number;  // nights * room.pricePerNight
};
```

Rooms are a hardcoded constant (4–5 rooms with placeholder images). Bookings live in a single `useReservations` hook backed by `useState<Booking[]>`.

## Core logic (TDD target)

A pure module `src/lib/reservations.ts` with no React, no DOM, no IO. This is what we test-drive.

- `nightsBetween(checkIn: string, checkOut: string): number` — whole nights between two ISO dates.
- `hasOverlap(bookings: Booking[], roomId: string, checkIn: string, checkOut: string): boolean` — true if any existing booking on the same room overlaps the proposed range. Edge-adjacent ranges (one booking's checkOut equals the next booking's checkIn) do **not** overlap.
- `createBooking(rooms: Room[], bookings: Booking[], input: { roomId; checkIn; checkOut }): { ok: true; booking: Booking } | { ok: false; error: string }` — validates the room exists, dates are well-formed, checkOut > checkIn, and no overlap on that room. Computes `totalPrice`.

### Test cases

- `nightsBetween` returns the night count for a valid range; returns 0 or negative when checkOut ≤ checkIn (the function itself doesn't error; `createBooking` enforces ordering).
- `hasOverlap`:
  - empty bookings → false
  - same room, fully overlapping range → true
  - same room, partial overlap on start → true
  - same room, partial overlap on end → true
  - same room, new range entirely inside an existing booking → true
  - same room, edge-adjacent (checkOut == next checkIn) → false
  - different room with overlapping dates → false
- `createBooking`:
  - happy path returns a booking with correct `totalPrice = nights × pricePerNight`
  - unknown `roomId` → error
  - checkOut equal to checkIn → error
  - checkOut before checkIn → error
  - overlap on same room → error

## UI components

Thin React components. They call the pure functions and render — no business logic in JSX.

- `App.tsx` — wires the hook, renders the grid and the bookings list, holds the modal-open state.
- `components/RoomCard.tsx` — renders a single room and emits a "book" event upward.
- `components/BookingModal.tsx` — controlled by `App`; owns the date inputs' local state; on confirm, calls `createBooking` and either pushes the booking via the hook or shows the returned error.
- `components/BookingsList.tsx` — renders the bookings array; handles the empty state.
- `state/useReservations.ts` — owns the bookings array; exposes `bookings`, `addBooking(booking)`.
- `lib/reservations.ts` — the pure logic above.
- `lib/rooms.ts` — the hardcoded `ROOMS` constant.

## Error handling

Validation errors from `createBooking` are surfaced as a string inline in the modal. No toasts, no global error boundary — this is a local demo. Unexpected runtime errors are not handled; the React dev overlay is acceptable for the workshop.

## Out of scope

These are intentionally excluded to fit the 25-minute timebox:

- Authentication, accounts, guest profiles.
- Payment, checkout, currency formatting beyond `$N`.
- Guest counts, room capacity, amenities filtering, search.
- Editing or cancelling bookings.
- Persistence across refresh (no localStorage, no backend, no DB).
- Deployment, hosting, environment config beyond what Vite ships with.
- Accessibility audit beyond what semantic HTML provides for free.

## Verification

- `npm test` — all `reservations.ts` tests pass.
- `npm run dev` — page loads, a room can be booked, the booking appears in the list, an overlapping booking on the same room is rejected with a visible error.
