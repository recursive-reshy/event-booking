// Packages
import request from 'supertest'
import { describe, expect, it } from 'vitest'
// Local
import { createApp } from './app.js'
import { createLogger } from './logger.js'
import { appDependencies } from './test-support/appDependencies.js'

const setup = (): { app: ReturnType<typeof createApp>, lines: string[] } => {
  const lines: string[] = []
  const logger = createLogger( 'info', { write: ( line: string ) => { lines.push( line ) } } )
  return { app: createApp( appDependencies( { logger } ) ), lines }
}

describe( 'createApp', () => {
  it( 'returns a JSON 404 for an unknown /api route', async () => {
    const response = await request( setup().app ).get( '/api/nope' )

    expect( response.status ).toBe( 404 )
    expect( response.body ).toEqual( {
      error: { code: 'NOT_FOUND', message: 'Route not found' },
    } )
  } )

  it( 'returns 400 for a body that is not valid JSON', async () => {
    const response = await request( setup().app )
      .post( '/api/nope' )
      .set( 'Content-Type', 'application/json' )
      .send( '{ nope' )

    expect( response.status ).toBe( 400 )
    expect( response.body ).toMatchObject( { error: { code: 'BAD_REQUEST' } } )
  } )

  it( 'logs each request without its query string', async () => {
    const { app, lines } = setup()

    await request( app ).get( '/api/nope?token=secret' )

    expect( lines ).toHaveLength( 1 )
    expect( JSON.parse( lines[ 0 ] ?? '' ) ).toMatchObject( {
      method: 'GET',
      path: '/api/nope',
      status: 404,
      durationMs: expect.any( Number ) as number,
    } )
  } )
} )
