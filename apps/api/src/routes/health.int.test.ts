// Packages
import request from 'supertest'
import { describe, expect, it } from 'vitest'
// Local
import { createApp } from '#src/app.js'
import { createLogger } from '#src/logger.js'
import { healthRepository } from '#src/repositories/healthRepository.js'
import { createHealthService } from '#src/services/healthService.js'

describe( 'GET /api/health against Postgres', () => {
  it( 'reports the database as up', async () => {
    const logger = createLogger( 'silent' )
    const healthService = createHealthService( { healthRepo: healthRepository, logger } )

    const response = await request( createApp( { logger, healthService } ) ).get( '/api/health' )

    expect( response.status ).toBe( 200 )
    expect( response.body ).toEqual( { status: 'ok', database: 'up' } )
  } )
} )
