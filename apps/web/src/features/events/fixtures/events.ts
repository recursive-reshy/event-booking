import type { Event as EventItem } from '@event-booking/shared'

export const gig: EventItem = {
  id: '00000000-0000-4000-8000-000000000001',
  title: 'Indie Night',
  description: 'Three bands.',
  venue: 'Sunflower Lounge',
  startsAt: '2030-06-15T19:00:00.000Z',
  capacity: 100,
  seatsLeft: 12,
  posterUrl: 'https://posters.example/indie.png',
}

export const soldOutTalk: EventItem = {
  ...gig,
  id: '00000000-0000-4000-8000-000000000002',
  title: 'Cloud Talk',
  seatsLeft: 0,
  posterUrl: null,
}
