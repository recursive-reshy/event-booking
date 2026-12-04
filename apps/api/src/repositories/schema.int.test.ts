// Packages
import { describe, expect, it } from 'vitest'
// Local
import { prisma } from './prismaClient.js'

const userData = { email: 'ada@example.com', passwordHash: 'hash', name: 'Ada' }

const eventData = {
  title: 'Gig',
  description: 'A gig',
  venue: 'Hall',
  startsAt: new Date( '2030-01-01T19:00:00Z' ),
  capacity: 10,
  seatsLeft: 10,
}

describe( 'database schema', () => {
  it( 'defaults a user to USER and a booking to PENDING', async () => {
    const user = await prisma.user.create( { data: userData } )
    const event = await prisma.event.create( { data: eventData } )

    const booking = await prisma.booking.create( {
      data: { userId: user.id, eventId: event.id, quantity: 2 },
    } )

    expect( user.role ).toBe( 'USER' )
    expect( booking ).toMatchObject( { status: 'PENDING', failureReason: null } )
    expect( event.posterKey ).toBeNull()
  } )

  it( 'rejects a second user with the same email', async () => {
    await prisma.user.create( { data: userData } )

    await expect( prisma.user.create( { data: userData } ) ).rejects.toThrow( /Unique/ )
  } )

  it( 'never lets seatsLeft go negative', async () => {
    const event = await prisma.event.create( { data: eventData } )

    const oversell = prisma.$executeRaw`
      UPDATE "Event" SET "seatsLeft" = "seatsLeft" - 11 WHERE id = ${ event.id }::uuid`

    await expect( oversell ).rejects.toThrow( /Event_seatsLeft_check/ )
  } )
} )
