// Packages
import { vi } from 'vitest'
// Local
import type { PosterStorage } from '#src/aws/s3.js'
import type { EventRecord, EventRepository } from '#src/repositories/eventRepository.js'

export const eventRecord: EventRecord = {
  id: '00000000-0000-4000-8000-000000000001',
  title: 'Gig',
  description: 'A gig',
  venue: 'Hall',
  startsAt: new Date( '2030-01-02T19:00:00Z' ),
  capacity: 10,
  seatsLeft: 10,
  posterKey: null,
}

export const eventDependencies = (): { eventRepo: EventRepository, storage: PosterStorage } => ( {
  eventRepo: {
    listUpcoming: vi.fn().mockResolvedValue( [ eventRecord ] ),
    findById: vi.fn().mockResolvedValue( eventRecord ),
    create: vi.fn().mockResolvedValue( eventRecord ),
    update: vi.fn().mockResolvedValue( eventRecord ),
    setPosterKey: vi.fn().mockResolvedValue( eventRecord ),
  },
  storage: {
    presignGet: vi.fn( ( key: string ) => Promise.resolve( `https://signed/${ key }` ) ),
    exists: vi.fn().mockResolvedValue( true ),
    presignPost: vi.fn().mockResolvedValue( { url: 'https://bucket/', fields: { a: 'b' } } ),
  },
} )
