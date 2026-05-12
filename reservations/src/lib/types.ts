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
