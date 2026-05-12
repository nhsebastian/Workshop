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
