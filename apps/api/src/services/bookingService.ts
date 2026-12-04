// Packages
import type { BookingAccepted, CreateBookingRequest } from '@event-booking/shared'
// Local
import type { BookingQueue } from '#src/aws/sqs.js'
import { AppError } from '#src/errors.js'
import type { BookingRepository } from '#src/repositories/bookingRepository.js'
import type { EventRepository } from '#src/repositories/eventRepository.js'
import { eventNotFound } from './eventService.js'

export type BookingService = {
  request: ( userId: string, input: CreateBookingRequest ) => Promise<BookingAccepted>
}

type Dependencies = {
  bookingRepo: BookingRepository
  eventRepo: EventRepository
  queue: BookingQueue
}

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
} )
