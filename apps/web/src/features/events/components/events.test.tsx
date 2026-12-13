import { render, screen } from '@testing-library/react'
import type { ReactElement } from 'react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { gig, soldOutTalk } from '../fixtures/events'
import { EventList } from './EventList'

const show = ( element: ReactElement ): void => {
  render( <MemoryRouter>{ element }</MemoryRouter> )
}

describe( 'EventList', () => {
  it( 'shows each event with its date, venue, seats and poster', () => {
    show( <EventList events={ [ gig, soldOutTalk ] } /> )

    expect( screen.getByRole( 'link', { name: 'Indie Night' } ).getAttribute( 'href' ) )
      .toBe( `/events/${ gig.id }` )
    expect( screen.getAllByText( /Sunflower Lounge/ ) ).toHaveLength( 2 )
    expect( screen.getAllByText( /2030/ ) ).toHaveLength( 2 )
    expect( screen.getByText( '12 seats left' ) ).toBeDefined()
    expect( screen.getByText( 'Sold out' ) ).toBeDefined()
    expect( screen.getByRole( 'img', { name: 'Poster for Indie Night' } ).getAttribute( 'src' ) )
      .toBe( gig.posterUrl )
    expect( screen.getAllByRole( 'img' ) ).toHaveLength( 1 )
  } )

  it( 'says when there is nothing on', () => {
    show( <EventList events={ [] } /> )

    expect( screen.getByText( 'No upcoming events' ) ).toBeDefined()
  } )
} )
