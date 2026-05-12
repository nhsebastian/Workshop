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
