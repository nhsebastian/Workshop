import type { Booking, Room } from './types'

const MS_PER_DAY = 1000 * 60 * 60 * 24

export function nightsBetween(checkIn: string, checkOut: string): number {
  const a = Date.parse(checkIn)
  const b = Date.parse(checkOut)
  return Math.round((b - a) / MS_PER_DAY)
}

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
