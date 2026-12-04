import { describe, expect, it } from 'vitest'
import { formatDateTime, formatSeats } from './formatters'

describe( 'formatters', () => {
  it( 'counts the seats', () => {
    expect( [ 0, 1, 2 ].map( formatSeats ) )
      .toEqual( [ 'Sold out', '1 seat left', '2 seats left' ] )
  } )

  it( 'writes a date a person can read', () => {
    expect( formatDateTime( '2030-06-15T12:00:00Z' ) ).toMatch( /15 Jun 2030/ )
  } )
} )
