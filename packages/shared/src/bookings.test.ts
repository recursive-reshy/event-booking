import { describe, expect, it } from 'vitest'
import { bookingAcceptedSchema, bookingSchema, createBookingRequestSchema } from './index.js'

const eventId = '00000000-0000-4000-8000-000000000001'
const id = '00000000-0000-4000-8000-000000000002'

describe( 'createBookingRequestSchema', () => {
  it.each( [ 1, 4 ] )( 'accepts %i tickets', ( quantity ) => {
    expect( createBookingRequestSchema.parse( { eventId, quantity } ) )
      .toEqual( { eventId, quantity } )
  } )

  it( 'drops fields only the server may set', () => {
    const parsed = createBookingRequestSchema.parse( {
      eventId, quantity: 1, status: 'CONFIRMED', userId: id,
    } )

    expect( parsed ).toEqual( { eventId, quantity: 1 } )
  } )

  it.each( [
    [ 'eventId', 'nope' ],
    [ 'quantity', 0 ],
    [ 'quantity', 5 ],
    [ 'quantity', 1.5 ],
    [ 'quantity', '2' ],
  ] )( 'rejects a bad %s (%s)', ( field, value ) => {
    const body = { eventId, quantity: 1, [ field ]: value }

    expect( createBookingRequestSchema.safeParse( body ).success ).toBe( false )
  } )
} )

describe( 'bookingAcceptedSchema', () => {
  it( 'is always pending', () => {
    expect( bookingAcceptedSchema.safeParse( { id, status: 'PENDING' } ).success ).toBe( true )
    expect( bookingAcceptedSchema.safeParse( { id, status: 'CONFIRMED' } ).success ).toBe( false )
  } )
} )

describe( 'bookingSchema', () => {
  const dto = {
    id,
    quantity: 2,
    status: 'PENDING',
    failureReason: null,
    createdAt: '2030-01-01T10:00:00.000Z',
    event: { id: eventId, title: 'Gig', venue: 'Hall', startsAt: '2030-01-02T19:00:00.000Z' },
  }

  it( 'carries the status and enough of the event to list it', () => {
    expect( bookingSchema.parse( dto ) ).toEqual( dto )
    expect( bookingSchema.parse( { ...dto, status: 'FAILED', failureReason: 'SOLD_OUT' } ) )
      .toMatchObject( { failureReason: 'SOLD_OUT' } )
  } )

  it( 'rejects an unknown status or reason', () => {
    expect( bookingSchema.safeParse( { ...dto, status: 'CANCELLED' } ).success ).toBe( false )
    expect( bookingSchema.safeParse( { ...dto, failureReason: 'OTHER' } ).success ).toBe( false )
  } )
} )
