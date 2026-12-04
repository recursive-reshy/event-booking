import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderApp } from '../../test-support/renderApp'
import { stubFetch } from '../../test-support/stubFetch'
import { alice, signedOut } from '../../test-support/users'
import { confirmed, failed, pending } from './fixtures/bookings'

const list = [
  confirmed,
  { ...failed, id: '00000000-0000-4000-8000-0000000000b2' },
  { ...pending, id: '00000000-0000-4000-8000-0000000000b3', quantity: 1 },
]

describe( 'my bookings page', () => {
  it( 'lists each booking with its status, reached from the top bar', async () => {
    stubFetch( {
      'GET /api/auth/me': { body: alice },
      'GET /api/events': { body: [] },
      'GET /api/me/bookings': { body: list },
    } )
    const { user } = renderApp( '/' )

    await user.click( await screen.findByRole( 'link', { name: 'My bookings' } ) )

    expect( await screen.findByText( 'Confirmed' ) ).toBeDefined()
    expect( screen.getByText( 'Sold out' ) ).toBeDefined()
    expect( screen.getByText( 'Pending' ) ).toBeDefined()
    expect( screen.getAllByRole( 'link', { name: 'Indie Night' } ) ).toHaveLength( 3 )
    expect( screen.getByText( /1 ticket ·/ ) ).toBeDefined()
    expect( screen.getAllByText( /2 tickets ·/ ) ).toHaveLength( 2 )
  } )

  it( 'says when there are none', async () => {
    stubFetch( { 'GET /api/auth/me': { body: alice }, 'GET /api/me/bookings': { body: [] } } )

    renderApp( '/bookings' )

    expect( await screen.findByText( 'You have no bookings yet' ) ).toBeDefined()
  } )

  it( 'says when they cannot be loaded', async () => {
    stubFetch( { 'GET /api/auth/me': { body: alice }, 'GET /api/me/bookings': { status: 500 } } )

    renderApp( '/bookings' )

    expect( ( await screen.findByRole( 'alert' ) ).textContent ).toContain( 'Something went wrong' )
  } )

  it( 'needs sign-in', async () => {
    stubFetch( { 'GET /api/auth/me': signedOut } )

    const { router } = renderApp( '/bookings' )

    expect( await screen.findByRole( 'heading', { name: 'Sign in' } ) ).toBeDefined()
    expect( router.state.location.pathname ).toBe( '/sign-in' )
  } )
} )
