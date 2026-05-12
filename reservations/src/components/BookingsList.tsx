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
