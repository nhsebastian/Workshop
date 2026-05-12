import { describe, it, expect } from 'vitest'
import { nightsBetween, hasOverlap, createBooking } from './reservations'
import type { Booking } from './types'
import { ROOMS } from './rooms'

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
    expect(hasOverlap([booking()], 'aurora', '2026-06-15', '2026-06-18')).toBe(false)
    expect(hasOverlap([booking()], 'aurora', '2026-06-05', '2026-06-10')).toBe(false)
  })

  it('returns false when the booking is for a different room', () => {
    expect(hasOverlap([booking()], 'harbor', '2026-06-11', '2026-06-13')).toBe(false)
  })
})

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
