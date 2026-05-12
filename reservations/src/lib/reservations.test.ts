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
