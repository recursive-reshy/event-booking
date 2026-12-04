// Packages
import type { Booking, BookingAccepted, CreateBookingRequest } from '@event-booking/shared'
// Local
import type { BookingQueue } from '#src/aws/sqs.js'
import { AppError } from '#src/errors.js'
import type { BookingRecord, BookingRepository } from '#src/repositories/bookingRepository.js'
import type { EventRepository } from '#src/repositories/eventRepository.js'
import { eventNotFound } from './eventService.js'

export type BookingService = {
  request: ( userId: string, input: CreateBookingRequest ) => Promise<BookingAccepted>
  get: ( userId: string, id: string ) => Promise<Booking>
  listMine: ( userId: string ) => Promise<Booking[]>
}

type Dependencies = {
  bookingRepo: BookingRepository
  eventRepo: EventRepository
  queue: BookingQueue
}

export const bookingNotFound = (): AppError =>
  new AppError( 404, 'BOOKING_NOT_FOUND', 'Booking not found' )

// Picks fields rather than spreading, so the user id stays on the server.
const toBookingDto = (
  { id, quantity, status, failureReason, createdAt, event }: BookingRecord,
): Booking => ( {
  id,
  quantity,
  status,
  failureReason,
  createdAt: createdAt.toISOString(),
  event: { ...event, startsAt: event.startsAt.toISOString() },
} )

export const createBookingService = (
  { bookingRepo, eventRepo, queue }: Dependencies,
): BookingService => ( {
  request: async ( userId, input ) => {
    const event = await eventRepo.findById( input.eventId )
    if( !event ) {
      throw eventNotFound()
    }
    // An early answer only: the worker's conditional update is what prevents overbooking.
    if( event.seatsLeft < input.quantity ) {
      throw new AppError( 409, 'SOLD_OUT', 'Not enough seats left' )
    }
    const { id } = await bookingRepo.create( { userId, ...input } )
    // If this fails the booking stays PENDING: a known limitation (docs/tasks.md).
    await queue.send( id )
    return { id, status: 'PENDING' }
  },
  get: async ( userId, id ) => {
    const record = await bookingRepo.findById( id )
    // Someone else's booking looks the same as none, so ids can't be probed.
    if( record?.userId !== userId ) {
      throw bookingNotFound()
    }
    return toBookingDto( record )
  },
  listMine: async ( userId ) => ( await bookingRepo.listByUser( userId ) ).map( toBookingDto ),
} )
