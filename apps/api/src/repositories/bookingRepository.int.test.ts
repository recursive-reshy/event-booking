// Packages
import {
  beforeEach, describe, expect, it,
} from 'vitest'
// Local
import { bookingRepository } from './bookingRepository.js'
import { eventRepository } from './eventRepository.js'
import { prisma } from './prismaClient.js'
import { userRepository } from './userRepository.js'

const missing = '00000000-0000-4000-8000-000000000000'
const startsAt = new Date( '2030-01-02T19:00:00Z' )

let userId: string
let eventId: string

beforeEach( async () => {
  const user = await userRepository.create( {
    email: 'ann@example.com', name: 'Ann', passwordHash: 'x',
  } )
  userId = user?.id ?? ''
  const event = await eventRepository.create( {
    title: 'Gig', description: 'A gig', venue: 'Hall', startsAt, capacity: 5,
  } )
  eventId = event.id
} )

const book = async ( quantity: number ): Promise<string> =>
  ( await bookingRepository.create( { userId, eventId, quantity } ) ).id

const seatsLeft = async (): Promise<number | undefined> =>
  ( await eventRepository.findById( eventId ) )?.seatsLeft

describe( 'bookingRepository', () => {
  it( 'creates a pending booking and finds it with its event', async () => {
    const created = await bookingRepository.create( { userId, eventId, quantity: 2 } )

    expect( created ).toEqual( {
      id: expect.any( String ) as string,
      userId,
      quantity: 2,
      status: 'PENDING',
      failureReason: null,
      createdAt: expect.any( Date ) as Date,
      event: { id: eventId, title: 'Gig', venue: 'Hall', startsAt },
    } )
    await expect( bookingRepository.findById( created.id ) ).resolves.toEqual( created )
    await expect( bookingRepository.findById( missing ) ).resolves.toBeNull()
    await expect( seatsLeft() ).resolves.toBe( 5 )
  } )

  it( 'lists only that user\'s bookings, newest first', async () => {
    const first = await book( 1 )
    const second = await book( 2 )
    await prisma.booking.update( {
      where: { id: first }, data: { createdAt: new Date( '2020-01-01T00:00:00Z' ) },
    } )

    const listed = await bookingRepository.listByUser( userId )

    expect( listed.map( ( booking ) => booking.id ) ).toEqual( [ second, first ] )
    await expect( bookingRepository.listByUser( missing ) ).resolves.toEqual( [] )
  } )
} )

describe( 'bookingRepository.confirm', () => {
  it( 'takes the seats and confirms', async () => {
    const id = await book( 5 )

    await expect( bookingRepository.confirm( id ) ).resolves.toMatchObject( {
      outcome: 'CONFIRMED',
      booking: { id, status: 'CONFIRMED', failureReason: null },
    } )
    await expect( seatsLeft() ).resolves.toBe( 0 )
  } )

  it( 'fails as sold out and takes nothing when too few seats are left', async () => {
    await bookingRepository.confirm( await book( 4 ) )
    const id = await book( 2 )

    await expect( bookingRepository.confirm( id ) ).resolves.toMatchObject( {
      outcome: 'SOLD_OUT',
      booking: { status: 'FAILED', failureReason: 'SOLD_OUT' },
    } )
    await expect( seatsLeft() ).resolves.toBe( 1 )
  } )

  it( 'does nothing the second time, even when both calls overlap', async () => {
    const id = await book( 2 )

    const results = await Promise.all( [
      bookingRepository.confirm( id ), bookingRepository.confirm( id ),
    ] )

    expect( results.map( ( result ) => result?.outcome ).sort() )
      .toEqual( [ 'ALREADY_PROCESSED', 'CONFIRMED' ] )
    await expect( seatsLeft() ).resolves.toBe( 3 )
  } )

  it( 'returns null for a missing booking', async () => {
    await expect( bookingRepository.confirm( missing ) ).resolves.toBeNull()
  } )
} )
