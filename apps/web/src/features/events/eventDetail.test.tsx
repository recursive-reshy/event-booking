import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderApp } from '../../test-support/renderApp'
import { stubFetch } from '../../test-support/stubFetch'
import { alice, signedOut } from '../../test-support/users'
import { confirmed } from '../bookings/fixtures/bookings'
import { gig, soldOutTalk } from './fixtures/events'

const path = `/events/${ gig.id }`

describe( 'event page', () => {
  it( 'books tickets and shows the confirmation', async () => {
    const fake = stubFetch( {
      'GET /api/auth/me': { body: alice },
      [ `GET /api${ path }` ]: { body: gig },
      'POST /api/bookings': { status: 202, body: { id: confirmed.id, status: 'PENDING' } },
      [ `GET /api/bookings/${ confirmed.id }` ]: { body: confirmed },
    } )
    const { user } = renderApp( path )

    expect( await screen.findByRole( 'heading', { name: 'Indie Night' } ) ).toBeDefined()
    await user.selectOptions( await screen.findByLabelText( 'Tickets' ), '2' )
    await user.click( screen.getByRole( 'button', { name: 'Book' } ) )

    expect( await screen.findByText( /Confirmed/ ) ).toBeDefined()
    expect( fake ).toHaveBeenCalledWith( '/api/bookings', expect.objectContaining( {
      body: JSON.stringify( { eventId: gig.id, quantity: 2 } ),
    } ) )
  } )

  it( 'says when the booking cannot be checked, and points to My bookings', async () => {
    stubFetch( {
      'GET /api/auth/me': { body: alice },
      [ `GET /api${ path }` ]: { body: gig },
      'POST /api/bookings': { status: 202, body: { id: confirmed.id, status: 'PENDING' } },
      [ `GET /api/bookings/${ confirmed.id }` ]: { status: 500 },
    } )
    const { user } = renderApp( path )

    await user.click( await screen.findByRole( 'button', { name: 'Book' } ) )

    expect( ( await screen.findByRole( 'alert' ) ).textContent )
      .toContain( 'Could not check your booking' )
    expect( screen.getByRole( 'link', { name: 'See my bookings' } ).getAttribute( 'href' ) )
      .toBe( '/bookings' )
  } )

  it( 'asks a visitor to sign in, and brings them back', async () => {
    stubFetch( { 'GET /api/auth/me': signedOut, [ `GET /api${ path }` ]: { body: gig } } )
    const { user, router } = renderApp( path )

    await user.click( await screen.findByRole( 'link', { name: 'Sign in to book' } ) )

    expect( router.state.location.pathname ).toBe( '/sign-in' )
    expect( router.state.location.state ).toEqual( { from: path } )
  } )

  it( 'offers no booking for a sold out event', async () => {
    stubFetch( {
      'GET /api/auth/me': { body: alice },
      [ `GET /api/events/${ soldOutTalk.id }` ]: { body: soldOutTalk },
    } )
    renderApp( `/events/${ soldOutTalk.id }` )

    expect( await screen.findByRole( 'heading', { name: 'Cloud Talk' } ) ).toBeDefined()
    expect( screen.getAllByText( 'Sold out' ) ).toHaveLength( 1 )
    expect( screen.queryByRole( 'button', { name: 'Book' } ) ).toBeNull()
  } )

  it( 'says when the event does not exist', async () => {
    stubFetch( {
      'GET /api/auth/me': signedOut,
      [ `GET /api${ path }` ]: {
        status: 404, body: { error: { code: 'EVENT_NOT_FOUND', message: 'Event not found' } },
      },
    } )
    renderApp( path )

    expect( ( await screen.findByRole( 'alert' ) ).textContent ).toContain( 'Event not found' )
  } )
} )
