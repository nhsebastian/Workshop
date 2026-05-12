import type { Room } from './types'

export const ROOMS: Room[] = [
  {
    id: 'aurora',
    name: 'Aurora Suite',
    description: 'Top-floor suite with floor-to-ceiling windows and a soaking tub.',
    pricePerNight: 320,
    imageUrl: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800&q=80',
  },
  {
    id: 'harbor',
    name: 'Harbor View King',
    description: 'King bed, private balcony overlooking the marina.',
    pricePerNight: 240,
    imageUrl: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800&q=80',
  },
  {
    id: 'garden',
    name: 'Garden Queen',
    description: 'Quiet ground-floor room opening onto the courtyard garden.',
    pricePerNight: 180,
    imageUrl: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800&q=80',
  },
  {
    id: 'loft',
    name: 'Studio Loft',
    description: 'Open-plan loft with a kitchenette — ideal for longer stays.',
    pricePerNight: 200,
    imageUrl: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80',
  },
]
