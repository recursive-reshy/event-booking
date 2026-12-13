import { render, screen } from '@testing-library/react'
import { createMemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { App } from './App'
import { createQueryClient } from './queryClient'
import { routes } from './routes'
import { stubFetch } from './test-support/stubFetch'
import { signedOut } from './test-support/users'

describe( 'App', () => {
  beforeEach( () => {
    stubFetch( { 'GET /api/auth/me': signedOut, 'GET /api/events': { body: [] } } )
  } )

  it( 'renders the app shell', () => {
    render( <App router={ createMemoryRouter( routes ) } queryClient={ createQueryClient() } /> )

    expect( screen.getByRole( 'banner' ) ).toBeDefined()
    expect( screen.getByRole( 'link', { name: 'Event Booking' } ) ).toBeDefined()
    expect( screen.getByRole( 'main' ) ).toBeDefined()
  } )

  it( 'says when a page does not exist', () => {
    const router = createMemoryRouter( routes, { initialEntries: [ '/nowhere' ] } )

    render( <App router={ router } queryClient={ createQueryClient() } /> )

    expect( screen.getByRole( 'heading', { name: 'Page not found' } ) ).toBeDefined()
  } )
} )
