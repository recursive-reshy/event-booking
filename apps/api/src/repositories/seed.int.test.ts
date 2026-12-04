// Packages
import { compare } from 'bcryptjs'
import { describe, expect, it } from 'vitest'
// Local
import { seedDatabase } from '../../prisma/seedData.js'
import { prisma } from './prismaClient.js'

const options = { password: 'seed-test-password', now: new Date( '2030-01-01T12:00:00Z' ) }

describe( 'seedDatabase', () => {
  it( 'creates one admin, two users and six upcoming events', async () => {
    await seedDatabase( prisma, options )

    const users = await prisma.user.findMany()
    const events = await prisma.event.findMany()

    expect( users.map( ( user ) => user.role ).sort() ).toEqual( [ 'ADMIN', 'USER', 'USER' ] )
    expect( events ).toHaveLength( 6 )
    for( const event of events ) {
      expect( event.startsAt.getTime() ).toBeGreaterThan( options.now.getTime() )
      expect( event.seatsLeft ).toBe( event.capacity )
    }
  } )

  it( 'stores the password hashed', async () => {
    await seedDatabase( prisma, options )

    const admin = await prisma.user.findFirstOrThrow( { where: { role: 'ADMIN' } } )

    expect( admin.passwordHash ).not.toContain( options.password )
    await expect( compare( options.password, admin.passwordHash ) ).resolves.toBe( true )
  } )

  it( 'can run again without duplicating or resetting anything', async () => {
    await seedDatabase( prisma, options )
    await prisma.event.updateMany( { data: { seatsLeft: 1 } } )

    await seedDatabase( prisma, options )

    expect( await prisma.user.count() ).toBe( 3 )
    expect( await prisma.event.count( { where: { seatsLeft: 1 } } ) ).toBe( 6 )
  } )
} )
