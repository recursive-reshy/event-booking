import { describe, expect, it } from 'vitest'
import { stubFetch } from '../../test-support/stubFetch'
import { alice, signedOut } from '../../test-support/users'
import { getMe, logIn, logOut, register } from './auth'

describe( 'auth api', () => {
  it( 'reads the signed-in user', async () => {
    stubFetch( { 'GET /api/auth/me': { body: alice } } )

    await expect( getMe() ).resolves.toEqual( alice )
  } )

  it( 'treats 401 as nobody signed in', async () => {
    stubFetch( { 'GET /api/auth/me': signedOut } )

    await expect( getMe() ).resolves.toBeNull()
  } )

  it( 'passes other failures on', async () => {
    stubFetch( { 'GET /api/auth/me': { status: 503 } } )

    await expect( getMe() ).rejects.toMatchObject( { status: 503 } )
  } )

  it( 'posts credentials, new accounts and sign-out', async () => {
    const fake = stubFetch( {
      'POST /api/auth/login': { body: alice },
      'POST /api/auth/register': { status: 201, body: alice },
      'POST /api/auth/logout': { status: 204 },
    } )
    const credentials = { email: alice.email, password: 'password-1' }

    await expect( logIn( credentials ) ).resolves.toEqual( alice )
    await expect( register( { ...credentials, name: 'Alice' } ) ).resolves.toEqual( alice )
    await logOut()

    expect( fake.mock.calls.map( ( [ url ] ) => url ) )
      .toEqual( [ '/api/auth/login', '/api/auth/register', '/api/auth/logout' ] )
  } )
} )
