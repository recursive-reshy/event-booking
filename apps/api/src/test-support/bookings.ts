// Packages
import { vi } from 'vitest'
// Local
import type { BookingQueue } from '#src/aws/sqs.js'
import type { BookingRecord, BookingRepository } from '#src/repositories/bookingRepository.js'
import { eventRecord } from './events.js'

export const bookingRecord: BookingRecord = {
  id: '00000000-0000-4000-8000-000000000002',
  userId: '00000000-0000-4000-8000-000000000003',
  quantity: 2,
  status: 'PENDING',
  failureReason: null,
  createdAt: new Date( '2030-01-01T10:00:00Z' ),
  event: {
    id: eventRecord.id,
    title: eventRecord.title,
    venue: eventRecord.venue,
    startsAt: eventRecord.startsAt,
  },
}

export const fakeBookingRepo = (): BookingRepository => ( {
  create: vi.fn().mockResolvedValue( bookingRecord ),
  findById: vi.fn().mockResolvedValue( bookingRecord ),
  listByUser: vi.fn().mockResolvedValue( [ bookingRecord ] ),
  confirm: vi.fn().mockResolvedValue( { outcome: 'CONFIRMED', booking: bookingRecord } ),
} )

export const fakeQueue = (): BookingQueue => ( {
  send: vi.fn().mockResolvedValue( undefined ),
  receive: vi.fn().mockResolvedValue( [] ),
  delete: vi.fn().mockResolvedValue( undefined ),
} )
