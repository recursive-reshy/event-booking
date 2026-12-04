import { screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderApp } from '../test-support/renderApp'
import { stubFetch } from '../test-support/stubFetch'
import { alice, signedOut } from '../test-support/users'

describe( 'signing in', () => {
  it( 'signs in and goes home, showing who can sign out', async () => {
    const fake = stubFetch( {
      'GET /api/auth/me': signedOut,
      'GET /api/events': { body: [] },
      'POST /api/auth/login': { body: alice },
    } )
    const { user, router } = renderApp( '/sign-in' )

    await user.type( await screen.findByLabelText( /email/i ), alice.email )
    await user.type( screen.getByLabelText( /password/i ), 'password-1' )
    await user.click( screen.getByRole( 'button', { name: 'Sign in' } ) )

    expect( await screen.findByRole( 'button', { name: 'Sign out' } ) ).toBeDefined()
    expect( router.state.location.pathname ).toBe( '/' )
    expect( fake ).toHaveBeenCalledWith( '/api/auth/login', expect.objectContaining( {
      body: JSON.stringify( { email: alice.email, password: 'password-1' } ),
    } ) )
  } )

  it( 'shows why sign-in failed', async () => {
    stubFetch( {
      'GET /api/auth/me': signedOut,
      'POST /api/auth/login': {
        status: 401,
        body: { error: { code: 'INVALID_CREDENTIALS', message: 'Wrong email or password' } },
      },
    } )
    const { user } = renderApp( '/sign-in' )

    await user.type( await screen.findByLabelText( /email/i ), alice.email )
    await user.type( screen.getByLabelText( /password/i ), 'wrong-password' )
    await user.click( screen.getByRole( 'button', { name: 'Sign in' } ) )

    expect( ( await screen.findByRole( 'alert' ) ).textContent )
      .toContain( 'Wrong email or password' )
  } )

  it( 'registers a new account', async () => {
    stubFetch( {
      'GET /api/auth/me': signedOut,
      'GET /api/events': { body: [] },
      'POST /api/auth/register': { status: 201, body: alice },
    } )
    const { user, router } = renderApp( '/register' )

    await user.type( await screen.findByLabelText( /name/i ), 'Alice' )
    await user.type( screen.getByLabelText( /email/i ), alice.email )
    await user.type( screen.getByLabelText( /password/i ), 'password-1' )
    await user.click( screen.getByRole( 'button', { name: 'Create account' } ) )

    await waitFor( () => { expect( router.state.location.pathname ).toBe( '/' ) } )
  } )

  it( 'signs out and offers sign-in again', async () => {
    stubFetch( {
      'GET /api/auth/me': { body: alice },
      'GET /api/events': { body: [] },
      'POST /api/auth/logout': { status: 204 },
    } )
    const { user } = renderApp( '/' )

    await user.click( await screen.findByRole( 'button', { name: 'Sign out' } ) )

    expect( await screen.findByRole( 'link', { name: 'Sign in' } ) ).toBeDefined()
  } )
} )
