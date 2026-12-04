import { describe, expect, it } from 'vitest'
import {
  createEventRequestSchema,
  eventSchema,
  posterConfirmRequestSchema,
  posterUploadRequestSchema,
  updateEventRequestSchema,
} from './index.js'

const valid = {
  title: 'Gig',
  description: 'A gig',
  venue: 'Hall',
  startsAt: '2030-01-01T19:00:00Z',
  capacity: 100,
}

describe( 'createEventRequestSchema', () => {
  it( 'accepts a complete event and trims text', () => {
    expect( createEventRequestSchema.parse( { ...valid, title: ' Gig ' } ) ).toEqual( valid )
  } )

  it( 'drops fields only the server may set', () => {
    const parsed = createEventRequestSchema.parse( { ...valid, seatsLeft: 1, posterKey: 'x' } )

    expect( parsed ).toEqual( valid )
  } )

  it.each( [
    [ 'title', ' ' ],
    [ 'venue', '' ],
    [ 'description', 'a'.repeat( 2001 ) ],
    [ 'startsAt', 'next Friday' ],
    [ 'capacity', 0 ],
    [ 'capacity', 1.5 ],
    [ 'capacity', 100_001 ],
  ] )( 'rejects a bad %s', ( field, value ) => {
    expect( createEventRequestSchema.safeParse( { ...valid, [ field ]: value } ).success )
      .toBe( false )
  } )
} )

describe( 'updateEventRequestSchema', () => {
  it( 'accepts any subset of the fields', () => {
    expect( updateEventRequestSchema.parse( { capacity: 5 } ) ).toEqual( { capacity: 5 } )
  } )

  it( 'rejects an empty or invalid change', () => {
    expect( updateEventRequestSchema.safeParse( {} ).success ).toBe( false )
    expect( updateEventRequestSchema.safeParse( { seatsLeft: 3 } ).success ).toBe( false )
    expect( updateEventRequestSchema.safeParse( { capacity: -1 } ).success ).toBe( false )
  } )
} )

describe( 'eventSchema', () => {
  it( 'allows an event without a poster', () => {
    const dto = {
      ...valid, id: '00000000-0000-4000-8000-000000000001', seatsLeft: 100, posterUrl: null,
    }

    expect( eventSchema.parse( dto ) ).toEqual( dto )
  } )
} )

describe( 'poster schemas', () => {
  it.each( [ 'image/jpeg', 'image/png', 'image/webp' ] )( 'accepts %s', ( contentType ) => {
    expect( posterUploadRequestSchema.safeParse( { contentType } ).success ).toBe( true )
  } )

  it( 'rejects other types and an empty key', () => {
    expect( posterUploadRequestSchema.safeParse( { contentType: 'image/svg+xml' } ).success )
      .toBe( false )
    expect( posterConfirmRequestSchema.safeParse( { key: '' } ).success ).toBe( false )
  } )
} )
