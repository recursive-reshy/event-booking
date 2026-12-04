// Packages
import request from 'supertest'
import {
  describe, expect, it, vi,
} from 'vitest'
// Local
import { createApp, type AppDependencies } from '#src/app.js'
import { AppError } from '#src/errors.js'
import { appDependencies } from '#src/test-support/appDependencies.js'
import { cookieFor } from '#src/test-support/session.js'

const body = { eventId: '00000000-0000-4000-8000-000000000001', quantity: 2 }

const setup = async () => {
  const deps: AppDependencies = appDependencies()
  return { deps, app: createApp( deps ), cookie: await cookieFor( deps, 'USER' ) }
}

describe( 'POST /api/bookings', () => {
  it( 'accepts the booking for the signed-in user with 202', async () => {
    const { app, deps, cookie } = await setup()

    const response = await request( app ).post( '/api/bookings' )
      .set( 'Cookie', cookie ).send( body )

    expect( response.status ).toBe( 202 )
    expect( response.body ).toMatchObject( { status: 'PENDING' } )
    expect( deps.bookingService.request ).toHaveBeenCalledWith( 'user-1', body )
  } )

  it( 'needs a signed-in user', async () => {
    const { app, deps } = await setup()

    const response = await request( app ).post( '/api/bookings' ).send( body )

    expect( response.status ).toBe( 401 )
    expect( deps.bookingService.request ).not.toHaveBeenCalled()
  } )

  it( 'rejects more than 4 tickets', async () => {
    const { app, deps, cookie } = await setup()

    const response = await request( app ).post( '/api/bookings' )
      .set( 'Cookie', cookie ).send( { ...body, quantity: 5 } )

    expect( response.status ).toBe( 400 )
    expect( response.body ).toMatchObject( { error: { code: 'VALIDATION_ERROR' } } )
    expect( deps.bookingService.request ).not.toHaveBeenCalled()
  } )

  it( 'answers 409 when sold out', async () => {
    const { app, deps, cookie } = await setup()
    vi.mocked( deps.bookingService.request )
      .mockRejectedValue( new AppError( 409, 'SOLD_OUT', 'Not enough seats left' ) )

    const response = await request( app ).post( '/api/bookings' )
      .set( 'Cookie', cookie ).send( body )

    expect( response.status ).toBe( 409 )
    expect( response.body ).toMatchObject( { error: { code: 'SOLD_OUT' } } )
  } )
} )

const id = '00000000-0000-4000-8000-000000000002'

describe( 'GET /api/bookings/:id', () => {
  it( 'asks for the booking as the signed-in user', async () => {
    const { app, deps, cookie } = await setup()

    const response = await request( app ).get( `/api/bookings/${ id }` ).set( 'Cookie', cookie )

    expect( response.status ).toBe( 200 )
    expect( deps.bookingService.get ).toHaveBeenCalledWith( 'user-1', id )
  } )

  it( 'returns 404 for an id that is not a UUID, without calling the service', async () => {
    const { app, deps, cookie } = await setup()

    const response = await request( app ).get( '/api/bookings/nope' ).set( 'Cookie', cookie )

    expect( response.status ).toBe( 404 )
    expect( response.body ).toMatchObject( { error: { code: 'BOOKING_NOT_FOUND' } } )
    expect( deps.bookingService.get ).not.toHaveBeenCalled()
  } )
} )

describe( 'GET /api/me/bookings', () => {
  it( 'lists the signed-in user\'s bookings', async () => {
    const { app, deps, cookie } = await setup()

    const response = await request( app ).get( '/api/me/bookings' ).set( 'Cookie', cookie )

    expect( response.status ).toBe( 200 )
    expect( response.body ).toEqual( [] )
    expect( deps.bookingService.listMine ).toHaveBeenCalledWith( 'user-1' )
  } )
} )

describe( 'reading bookings', () => {
  it.each( [ `/api/bookings/${ id }`, '/api/me/bookings' ] )( '%s needs sign-in', async ( url ) => {
    const { app } = await setup()

    expect( ( await request( app ).get( url ) ).status ).toBe( 401 )
  } )
} )
