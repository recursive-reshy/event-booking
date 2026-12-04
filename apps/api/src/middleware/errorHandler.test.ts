// Packages
import express from 'express'
import request from 'supertest'
import {
  describe, expect, it, vi,
} from 'vitest'
// Local
import { AppError } from '#src/errors.js'
import { createLogger } from '#src/logger.js'
import { createErrorHandler } from './errorHandler.js'

const appThrowing = ( error: Error ): { app: express.Express, logged: () => number } => {
  const logger = createLogger( 'silent' )
  const spy = vi.spyOn( logger, 'error' )
  const app = express()
  app.get( '/boom', () => Promise.reject( error ) )
  app.use( createErrorHandler( logger ) )
  return { app, logged: () => spy.mock.calls.length }
}

describe( 'createErrorHandler', () => {
  it( 'maps an AppError to its status, code and message', async () => {
    const { app, logged } = appThrowing( new AppError( 409, 'SOLD_OUT', 'Sold out' ) )

    const response = await request( app ).get( '/boom' )

    expect( response.status ).toBe( 409 )
    expect( response.body ).toEqual( { error: { code: 'SOLD_OUT', message: 'Sold out' } } )
    expect( logged() ).toBe( 0 )
  } )

  it( 'hides and logs anything unexpected', async () => {
    const { app, logged } = appThrowing( new Error( 'password for db is hunter2' ) )

    const response = await request( app ).get( '/boom' )

    expect( response.status ).toBe( 500 )
    expect( response.body ).toEqual( {
      error: { code: 'INTERNAL_ERROR', message: 'Something went wrong' },
    } )
    expect( logged() ).toBe( 1 )
  } )
} )
