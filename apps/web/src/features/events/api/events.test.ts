import { describe, expect, it } from 'vitest'
import { stubFetch } from '../../../test-support/stubFetch'
import { gig } from '../fixtures/events'
import { getEvent, listEvents } from './events'

describe( 'events api', () => {
  it( 'lists events and reads one', async () => {
    stubFetch( {
      'GET /api/events': { body: [ gig ] },
      [ `GET /api/events/${ gig.id }` ]: { body: gig },
    } )

    await expect( listEvents() ).resolves.toEqual( [ gig ] )
    await expect( getEvent( gig.id ) ).resolves.toEqual( gig )
  } )
} )
