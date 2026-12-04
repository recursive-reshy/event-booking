import { render, screen } from '@testing-library/react'
import { createMemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { App } from './App'
import { createQueryClient } from './queryClient'
import { routes } from './routes'

describe( 'App', () => {
  it( 'renders the app shell', () => {
    render( <App router={ createMemoryRouter( routes ) } queryClient={ createQueryClient() } /> )

    expect( screen.getByRole( 'banner' ) ).toBeDefined()
    expect( screen.getByRole( 'link', { name: 'Event Booking' } ) ).toBeDefined()
    expect( screen.getByRole( 'main' ) ).toBeDefined()
  } )
} )
