import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { BookingForm } from './BookingForm'
import { BookingProgress } from './BookingProgress'

const options = (): string[] =>
  screen.getAllByRole( 'option' ).map( ( option ) => option.textContent )

describe( 'BookingForm', () => {
  it( 'offers 1 to 4 tickets and books the number chosen', async () => {
    const onBook = vi.fn()
    const user = userEvent.setup()
    render( <BookingForm seatsLeft={ 100 } onBook={ onBook } error={ null } isPending={ false } /> )

    await user.selectOptions( screen.getByLabelText( 'Tickets' ), '3' )
    await user.click( screen.getByRole( 'button', { name: 'Book' } ) )

    expect( options() ).toEqual( [ '1', '2', '3', '4' ] )
    expect( onBook ).toHaveBeenCalledWith( 3 )
  } )

  it( 'offers no more than the seats left, and shows a refusal', () => {
    render(
      <BookingForm seatsLeft={ 2 } onBook={ vi.fn() } error="Not enough seats left" isPending />,
    )

    expect( options() ).toEqual( [ '1', '2' ] )
    expect( screen.getByRole( 'alert' ).textContent ).toContain( 'Not enough seats left' )
    expect( screen.getByRole<HTMLButtonElement>( 'button', { name: 'Book' } ).disabled )
      .toBe( true )
  } )
} )

describe( 'BookingProgress', () => {
  it.each( [
    [ 'PENDING', 'status', 'Pending' ],
    [ 'CONFIRMED', 'status', 'Confirmed' ],
    [ 'FAILED', 'alert', 'Sold out' ],
  ] as const )( 'says what %s means', ( status, role, text ) => {
    render( <BookingProgress status={ status } /> )

    expect( screen.getByRole( role ).textContent ).toContain( text )
  } )
} )
