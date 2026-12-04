// Packages
import {
  describe, expect, it, vi,
} from 'vitest'
// Local
import type { EventRecord } from '#src/repositories/eventRepository.js'
import { eventDependencies, eventRecord } from '#src/test-support/events.js'
import { createEventService } from './eventService.js'

const now = new Date( '2030-01-01T00:00:00Z' )
const withPoster: EventRecord = { ...eventRecord, posterKey: 'posters/e1/a.png' }

describe( 'eventService.listUpcoming', () => {
  it( 'returns DTOs with a presigned URL only where there is a poster', async () => {
    const deps = eventDependencies()
    vi.mocked( deps.eventRepo.listUpcoming ).mockResolvedValue( [ withPoster, eventRecord ] )

    const events = await createEventService( { ...deps, now: () => now } ).listUpcoming()

    expect( deps.eventRepo.listUpcoming ).toHaveBeenCalledWith( now )
    expect( events.map( ( event ) => event.posterUrl ) )
      .toEqual( [ 'https://signed/posters/e1/a.png', null ] )
    expect( events[ 0 ] ).not.toHaveProperty( 'posterKey' )
    expect( events[ 0 ]?.startsAt ).toBe( '2030-01-02T19:00:00.000Z' )
  } )
} )

describe( 'eventService.get', () => {
  it( 'returns the event', async () => {
    const service = createEventService( eventDependencies() )

    await expect( service.get( eventRecord.id ) ).resolves.toMatchObject( { title: 'Gig' } )
  } )

  it( 'throws 404 when there is none', async () => {
    const deps = eventDependencies()
    vi.mocked( deps.eventRepo.findById ).mockResolvedValue( null )

    await expect( createEventService( deps ).get( eventRecord.id ) )
      .rejects.toMatchObject( { status: 404, code: 'EVENT_NOT_FOUND' } )
  } )
} )

const input = {
  title: 'Gig',
  description: 'A gig',
  venue: 'Hall',
  startsAt: '2030-01-02T20:00:00+01:00',
  capacity: 10,
}

describe( 'eventService.create', () => {
  it( 'stores the start time as an instant and returns the DTO', async () => {
    const deps = eventDependencies()

    const created = await createEventService( deps ).create( input )

    expect( deps.eventRepo.create )
      .toHaveBeenCalledWith( { ...input, startsAt: new Date( '2030-01-02T19:00:00Z' ) } )
    expect( created.id ).toBe( eventRecord.id )
  } )
} )

describe( 'eventService.update', () => {
  it( 'passes only the changes on', async () => {
    const deps = eventDependencies()

    await createEventService( deps ).update( eventRecord.id, { capacity: 20 } )

    expect( deps.eventRepo.update ).toHaveBeenCalledWith( eventRecord.id, { capacity: 20 } )
  } )

  it.each( [
    [ null, 404, 'EVENT_NOT_FOUND' ],
    [ 'BELOW_BOOKED' as const, 409, 'CAPACITY_BELOW_BOOKED' ],
  ] )( 'turns a %s result into %i', async ( result, status, code ) => {
    const deps = eventDependencies()
    vi.mocked( deps.eventRepo.update ).mockResolvedValue( result )

    await expect( createEventService( deps ).update( eventRecord.id, { capacity: 1 } ) )
      .rejects.toMatchObject( { status, code } )
  } )
} )
