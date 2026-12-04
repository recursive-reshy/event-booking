// Packages
import express from 'express'
import request from 'supertest'
import { describe, expect, it } from 'vitest'
// Local
import { createLogger } from '#src/logger.js'
import { createTokenService } from '#src/services/tokenService.js'
import { createRequireAuth, getAuth, requireAdmin } from './auth.js'
import { createErrorHandler } from './errorHandler.js'

const tokenService = createTokenService( { secret: 'a-secret-that-is-at-least-32-characters' } )

const app = express()
const requireAuth = createRequireAuth( tokenService )
app.get( '/private', requireAuth, ( _req, res ) => { res.json( getAuth( res ) ) } )
app.get( '/admin', requireAuth, requireAdmin, ( _req, res ) => { res.sendStatus( 204 ) } )
app.get( '/unguarded', requireAdmin, ( _req, res ) => { res.sendStatus( 204 ) } )
app.use( createErrorHandler( createLogger( 'silent' ) ) )

const cookieFor = async ( role: 'USER' | 'ADMIN' ): Promise<string> =>
  `theme=dark; token=${ await tokenService.sign( { userId: 'user-1', role } ) }`

describe( 'requireAuth', () => {
  it( 'passes the claims on for a valid cookie', async () => {
    const response = await request( app ).get( '/private' )
      .set( 'Cookie', await cookieFor( 'USER' ) )

    expect( response.status ).toBe( 200 )
    expect( response.body ).toEqual( { userId: 'user-1', role: 'USER' } )
  } )

  it.each( [ '', 'theme=dark', 'token=', 'token=rubbish', 'xtoken=abc' ] )(
    'returns 401 for the cookie header "%s"',
    async ( cookie ) => {
      const response = await request( app ).get( '/private' ).set( 'Cookie', cookie )

      expect( response.status ).toBe( 401 )
      expect( response.body ).toMatchObject( { error: { code: 'UNAUTHENTICATED' } } )
    },
  )
} )

describe( 'requireAdmin', () => {
  it( 'lets an admin through and refuses a user with 403', async () => {
    const asAdmin = await request( app ).get( '/admin' ).set( 'Cookie', await cookieFor( 'ADMIN' ) )
    const asUser = await request( app ).get( '/admin' ).set( 'Cookie', await cookieFor( 'USER' ) )

    expect( asAdmin.status ).toBe( 204 )
    expect( asUser.status ).toBe( 403 )
    expect( asUser.body ).toMatchObject( { error: { code: 'FORBIDDEN' } } )
  } )

  it( 'returns 401 if used without requireAuth', async () => {
    const response = await request( app ).get( '/unguarded' )

    expect( response.status ).toBe( 401 )
  } )
} )
