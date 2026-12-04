import { describe, expect, it } from 'vitest'
import { readEventForm, toLocalInput } from './eventFormValues'

const form = ( values: Record<string, string> ): FormData => {
  const data = new FormData()
  for( const [ name, value ] of Object.entries( values ) ) {
    data.append( name, value )
  }
  return data
}

describe( 'event form values', () => {
  it( 'turns a stored time into the input format and back', () => {
    const local = toLocalInput( '2030-06-15T19:00:00.000Z' )

    expect( local ).toMatch( /^2030-06-1\dT\d\d:00$/ )
    expect( new Date( local ).toISOString() ).toBe( '2030-06-15T19:00:00.000Z' )
  } )

  it( 'names the fields that are wrong', () => {
    const result = readEventForm( form( {
      title: ' ', description: 'd', venue: 'v', startsAt: '', capacity: '0',
    } ) )

    expect( result ).toEqual( { problem: 'Check these fields: title, startsAt, capacity' } )
  } )
} )
