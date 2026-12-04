import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderApp } from '../../test-support/renderApp'
import { stubFetch } from '../../test-support/stubFetch'
import { signedOut } from '../../test-support/users'
import { gig } from './fixtures/events'

describe( 'events page', () => {
  it( 'shows progress, then the upcoming events, to a visitor', async () => {
    stubFetch( { 'GET /api/auth/me': signedOut, 'GET /api/events': { body: [ gig ] } } )

    renderApp( '/' )

    expect( screen.getByRole( 'status', { name: 'Loading events' } ) ).toBeDefined()
    expect( await screen.findByRole( 'link', { name: 'Indie Night' } ) ).toBeDefined()
  } )

  it( 'says when the events cannot be loaded', async () => {
    stubFetch( { 'GET /api/auth/me': signedOut, 'GET /api/events': { status: 500 } } )

    renderApp( '/' )

    expect( ( await screen.findByRole( 'alert' ) ).textContent ).toContain( 'Something went wrong' )
  } )
} )
