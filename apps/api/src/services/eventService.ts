// Packages
import type { CreateEventRequest, Event, UpdateEventRequest } from '@event-booking/shared'
// Local
import type { PosterStorage } from '#src/aws/s3.js'
import { AppError } from '#src/errors.js'
import type { EventRecord, EventRepository } from '#src/repositories/eventRepository.js'

export type EventService = {
  listUpcoming: () => Promise<Event[]>
  get: ( id: string ) => Promise<Event>
  create: ( input: CreateEventRequest ) => Promise<Event>
  update: ( id: string, changes: UpdateEventRequest ) => Promise<Event>
}

type Dependencies = {
  eventRepo: EventRepository
  storage: PosterStorage
  now?: () => Date
}

export const eventNotFound = (): AppError =>
  new AppError( 404, 'EVENT_NOT_FOUND', 'Event not found' )

export const toEventDto = async (
  { posterKey, startsAt, ...event }: EventRecord,
  storage: PosterStorage,
): Promise<Event> => ( {
  ...event,
  startsAt: startsAt.toISOString(),
  posterUrl: posterKey ? await storage.presignGet( posterKey ) : null,
} )

export const createEventService = (
  { eventRepo, storage, now = () => new Date() }: Dependencies,
): EventService => ( {
  listUpcoming: async () => {
    const records = await eventRepo.listUpcoming( now() )
    return Promise.all( records.map( ( record ) => toEventDto( record, storage ) ) )
  },
  get: async ( id ) => {
    const record = await eventRepo.findById( id )
    if( !record ) {
      throw eventNotFound()
    }
    return toEventDto( record, storage )
  },
  create: async ( { startsAt, ...input } ) => {
    const record = await eventRepo.create( { ...input, startsAt: new Date( startsAt ) } )
    return toEventDto( record, storage )
  },
  update: async ( id, { startsAt, ...changes } ) => {
    const result = await eventRepo.update( id, {
      ...changes, ...( startsAt ? { startsAt: new Date( startsAt ) } : {} ),
    } )
    if( result === 'BELOW_BOOKED' ) {
      const message = 'Capacity cannot be less than the seats already booked'
      throw new AppError( 409, 'CAPACITY_BELOW_BOOKED', message )
    }
    if( !result ) {
      throw eventNotFound()
    }
    return toEventDto( result, storage )
  },
} )
