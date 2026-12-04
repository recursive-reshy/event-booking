// Packages
import request from 'supertest'
import { describe, expect, it } from 'vitest'
// Local
import { createApp } from '#src/app.js'
import { config } from '#src/config.js'
import { createDependencies } from '#src/dependencies.js'
import { createLogger } from '#src/logger.js'

const app = createApp( createDependencies( config, createLogger( 'silent' ) ) )

const account = { email: 'ada@example.com', name: 'Ada', password: 'correct-horse' }
const credentials = { email: account.email, password: account.password }

describe( 'auth round trip', () => {
  it( 'registers, logs in, reads me and logs out', async () => {
    const registered = await request( app ).post( '/api/auth/register' ).send( account )
    expect( registered.status ).toBe( 201 )
    expect( registered.body ).toMatchObject( { email: account.email, role: 'USER' } )
    expect( registered.body ).not.toHaveProperty( 'passwordHash' )

    // The agent keeps cookies between requests, as a browser does.
    const browser = request.agent( app )
    expect( ( await browser.post( '/api/auth/login' ).send( credentials ) ).status ).toBe( 200 )

    const me = await browser.get( '/api/auth/me' )
    expect( me.body ).toEqual( registered.body )

    expect( ( await browser.post( '/api/auth/logout' ) ).status ).toBe( 204 )
    expect( ( await browser.get( '/api/auth/me' ) ).status ).toBe( 401 )
  } )

  it( 'refuses the same email twice and a wrong password', async () => {
    await request( app ).post( '/api/auth/register' ).send( account )

    const again = await request( app ).post( '/api/auth/register' )
      .send( { ...account, email: 'ADA@example.com' } )
    const wrong = await request( app ).post( '/api/auth/login' )
      .send( { ...credentials, password: 'wrong-horse' } )

    expect( again.status ).toBe( 409 )
    expect( wrong.status ).toBe( 401 )
  } )
} )
