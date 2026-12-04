// Packages
import request from 'supertest'
import { describe, expect, it } from 'vitest'
// Local
import { createApp } from '#src/app.js'
import { config } from '#src/config.js'
import { createDependencies } from '#src/dependencies.js'
import { createLogger } from '#src/logger.js'

describe( 'GET /api/health against Postgres', () => {
  it( 'reports the database as up', async () => {
    const app = createApp( createDependencies( config, createLogger( 'silent' ) ) )

    const response = await request( app ).get( '/api/health' )

    expect( response.status ).toBe( 200 )
    expect( response.body ).toEqual( { status: 'ok', database: 'up' } )
  } )
} )
