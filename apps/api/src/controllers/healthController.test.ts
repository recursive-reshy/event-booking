// Packages
import request from 'supertest'
import {
  describe, expect, it, vi,
} from 'vitest'
// Local
import { createApp } from '#src/app.js'
import { appDependencies } from '#src/test-support/appDependencies.js'

const getHealth = async ( healthy: boolean ): Promise<request.Response> => {
  const healthService = { check: vi.fn().mockResolvedValue( healthy ) }
  const app = createApp( appDependencies( { healthService } ) )
  return request( app ).get( '/api/health' )
}

describe( 'GET /api/health', () => {
  it( 'returns 200 when healthy', async () => {
    const response = await getHealth( true )

    expect( response.status ).toBe( 200 )
    expect( response.body ).toEqual( { status: 'ok', database: 'up' } )
  } )

  it( 'returns 503 when the database is down', async () => {
    const response = await getHealth( false )

    expect( response.status ).toBe( 503 )
    expect( response.body ).toEqual( { status: 'degraded', database: 'down' } )
  } )
} )
