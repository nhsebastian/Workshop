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
          rooms={ROOMS}
          bookings={bookings}
          onConfirm={handleConfirm}
          onClose={() => setSelected(null)}
        />
      )}
    </main>
  )
}
