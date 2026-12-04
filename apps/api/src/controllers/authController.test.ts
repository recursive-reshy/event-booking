// Packages
import request from 'supertest'
import {
  describe, expect, it, vi,
} from 'vitest'
// Local
import { createApp, type AppDependencies } from '#src/app.js'
import { AppError } from '#src/errors.js'
import { appDependencies } from '#src/test-support/appDependencies.js'

const user = {
  id: '00000000-0000-4000-8000-000000000001',
  email: 'ada@example.com',
  name: 'Ada',
  role: 'USER' as const,
}
const body = { email: 'ada@example.com', name: 'Ada', password: 'correct-horse' }

const setup = ( overrides: Partial<AppDependencies> = {} ): {
  app: ReturnType<typeof createApp>
  deps: AppDependencies
} => {
  const deps = appDependencies( {
    authService: {
      register: vi.fn().mockResolvedValue( { user, token: 'signed' } ),
      login: vi.fn().mockResolvedValue( { user, token: 'signed' } ),
      currentUser: vi.fn().mockResolvedValue( user ),
    },
    ...overrides,
  } )
  return { app: createApp( deps ), deps }
}

const signedIn = async ( deps: AppDependencies ): Promise<string> =>
  `token=${ await deps.tokenService.sign( { userId: user.id, role: 'USER' } ) }`

const cookieOf = ( response: request.Response ): string =>
  String( response.headers[ 'set-cookie' ] )

describe( 'POST /api/auth/register', () => {
  it( 'returns 201 with the user and sets the cookie', async () => {
    const response = await request( setup().app ).post( '/api/auth/register' ).send( body )

    expect( response.status ).toBe( 201 )
    expect( response.body ).toEqual( user )
    expect( cookieOf( response ) ).toMatch( /^token=signed; Max-Age=28800; Path=\/; / )
    expect( cookieOf( response ) ).toContain( 'HttpOnly; SameSite=Lax' )
    expect( cookieOf( response ) ).not.toContain( 'Secure' )
  } )

  it( 'marks the cookie Secure when configured to', async () => {
    const { app } = setup( { cookieSecure: true } )

    const response = await request( app ).post( '/api/auth/register' ).send( body )

    expect( cookieOf( response ) ).toContain( 'Secure' )
  } )

  it( 'returns 400 for a bad body without calling the service', async () => {
    const { app, deps } = setup()

    const response = await request( app ).post( '/api/auth/register' )
      .send( { ...body, password: 'short' } )

    expect( response.status ).toBe( 400 )
    expect( response.body ).toMatchObject( { error: { code: 'VALIDATION_ERROR' } } )
    expect( deps.authService.register ).not.toHaveBeenCalled()
  } )
} )

describe( 'POST /api/auth/login', () => {
  it( 'returns 200, passes the normalised email on and sets the cookie', async () => {
    const { app, deps } = setup()

    const response = await request( app ).post( '/api/auth/login' )
      .send( { email: 'ADA@example.com', password: 'correct-horse' } )

    expect( response.status ).toBe( 200 )
    expect( cookieOf( response ) ).toContain( 'token=signed' )
    expect( deps.authService.login )
      .toHaveBeenCalledWith( { email: user.email, password: 'correct-horse' } )
  } )

  it( 'returns the service error and no cookie for bad credentials', async () => {
    const { app, deps } = setup()
    vi.mocked( deps.authService.login )
      .mockRejectedValue( new AppError( 401, 'INVALID_CREDENTIALS', 'Wrong email or password' ) )

    const response = await request( app ).post( '/api/auth/login' ).send( body )

    expect( response.status ).toBe( 401 )
    expect( response.headers[ 'set-cookie' ] ).toBeUndefined()
  } )

  it( 'returns 400 when there is no body', async () => {
    const response = await request( setup().app ).post( '/api/auth/login' )

    expect( response.status ).toBe( 400 )
  } )
} )

describe( 'POST /api/auth/logout and GET /api/auth/me', () => {
  it( 'returns 401 to both without a cookie', async () => {
    const { app } = setup()

    expect( ( await request( app ).post( '/api/auth/logout' ) ).status ).toBe( 401 )
    expect( ( await request( app ).get( '/api/auth/me' ) ).status ).toBe( 401 )
  } )

  it( 'returns the current user', async () => {
    const { app, deps } = setup()

    const response = await request( app ).get( '/api/auth/me' )
      .set( 'Cookie', await signedIn( deps ) )

    expect( response.body ).toEqual( user )
    expect( deps.authService.currentUser ).toHaveBeenCalledWith( user.id )
  } )

  it( 'clears the cookie with 204', async () => {
    const { app, deps } = setup()

    const response = await request( app ).post( '/api/auth/logout' )
      .set( 'Cookie', await signedIn( deps ) )

    expect( response.status ).toBe( 204 )
    expect( cookieOf( response ) ).toMatch( /^token=; Path=\/; Expires=Thu, 01 Jan 1970/ )
  } )
} )
