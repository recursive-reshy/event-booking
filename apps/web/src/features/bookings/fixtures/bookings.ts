import type { Booking } from '@event-booking/shared'
import { gig } from '../../events/fixtures/events'

export const pending: Booking = {
  id: '00000000-0000-4000-8000-0000000000b1',
  quantity: 2,
  status: 'PENDING',
  failureReason: null,
  createdAt: '2030-01-01T10:00:00.000Z',
  event: { id: gig.id, title: gig.title, venue: gig.venue, startsAt: gig.startsAt },
}

export const confirmed: Booking = { ...pending, status: 'CONFIRMED' }

export const failed: Booking = { ...pending, status: 'FAILED', failureReason: 'SOLD_OUT' }
