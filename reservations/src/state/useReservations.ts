import { useState, useCallback } from 'react'
import type { Booking } from '../lib/types'

export function useReservations() {
  const [bookings, setBookings] = useState<Booking[]>([])

  const addBooking = useCallback((booking: Booking) => {
    setBookings((prev) => [...prev, booking])
  }, [])

  return { bookings, addBooking }
}
