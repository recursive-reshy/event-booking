// Packages
import { describe, expect, it } from 'vitest'
// Local
import { eventRepository, type NewEvent } from './eventRepository.js'
import { prisma } from './prismaClient.js'

const newEvent: NewEvent = {
  title: 'Gig',
  description: 'A gig',
  venue: 'Hall',
  startsAt: new Date( '2030-01-02T19:00:00Z' ),
  capacity: 10,
}
const missing = '00000000-0000-4000-8000-000000000000'

const sellSeats = async ( id: string, seats: number ): Promise<void> => {
  await prisma.event.update( { where: { id }, data: { seatsLeft: { decrement: seats } } } )
}

describe( 'eventRepository', () => {
  it( 'creates an event with every seat free and finds it', async () => {
    const created = await eventRepository.create( newEvent )

    expect( created ).toEqual( {
      ...newEvent, id: expect.any( String ) as string, seatsLeft: 10, posterKey: null,
    } )
    await expect( eventRepository.findById( created.id ) ).resolves.toEqual( created )
    await expect( eventRepository.findById( missing ) ).resolves.toBeNull()
  } )

  it( 'lists only upcoming events, soonest first', async () => {
    const at = ( title: string, date: string ): NewEvent =>
      ( { ...newEvent, title, startsAt: new Date( date ) } )
    await eventRepository.create( at( 'later', '2030-03-01T00:00:00Z' ) )
    await eventRepository.create( at( 'past', '2029-12-01T00:00:00Z' ) )
    await eventRepository.create( at( 'sooner', '2030-02-01T00:00:00Z' ) )

    const listed = await eventRepository.listUpcoming( new Date( '2030-01-01T00:00:00Z' ) )

    expect( listed.map( ( event ) => event.title ) ).toEqual( [ 'sooner', 'later' ] )
  } )

  it( 'moves seatsLeft with the capacity, keeping booked seats booked', async () => {
    const { id } = await eventRepository.create( newEvent )
    await sellSeats( id, 4 )

    await expect( eventRepository.update( id, { capacity: 15, title: 'Big gig' } ) )
      .resolves.toMatchObject( { capacity: 15, seatsLeft: 11, title: 'Big gig' } )
    await expect( eventRepository.update( id, { capacity: 4 } ) )
      .resolves.toMatchObject( { capacity: 4, seatsLeft: 0 } )
  } )

  it( 'refuses a capacity below the seats booked and changes nothing', async () => {
    const { id } = await eventRepository.create( newEvent )
    await sellSeats( id, 4 )

    await expect( eventRepository.update( id, { capacity: 3, title: 'Tiny' } ) )
      .resolves.toBe( 'BELOW_BOOKED' )
    await expect( eventRepository.findById( id ) )
      .resolves.toMatchObject( { capacity: 10, seatsLeft: 6, title: 'Gig' } )
  } )

  it( 'sets the poster key, and returns null for a missing event', async () => {
    const { id } = await eventRepository.create( newEvent )

    await expect( eventRepository.setPosterKey( id, 'posters/a.png' ) )
      .resolves.toMatchObject( { posterKey: 'posters/a.png' } )
    await expect( eventRepository.update( missing, { title: 'x' } ) ).resolves.toBeNull()
  } )
} )
