import { describe, expect, it } from 'vitest'
import { stubFetch } from '../../../test-support/stubFetch'
import { pending } from '../fixtures/bookings'
import { createBooking, getBooking } from './bookings'

describe( 'bookings api', () => {
  it( 'requests tickets and reads the booking back', async () => {
    const fake = stubFetch( {
      'POST /api/bookings': { status: 202, body: { id: pending.id, status: 'PENDING' } },
      [ `GET /api/bookings/${ pending.id }` ]: { body: pending },
    } )
    const input = { eventId: pending.event.id, quantity: 2 }

    await expect( createBooking( input ) ).resolves.toEqual( { id: pending.id, status: 'PENDING' } )
    await expect( getBooking( pending.id ) ).resolves.toEqual( pending )

    expect( fake.mock.calls[ 0 ]?.[ 1 ]?.body ).toBe( JSON.stringify( input ) )
  } )
} )
