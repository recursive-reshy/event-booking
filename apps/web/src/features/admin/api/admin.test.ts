import { describe, expect, it } from 'vitest'
import { stubFetch } from '../../../test-support/stubFetch'
import { gig } from '../../events/fixtures/events'
import { createEvent, updateEvent, uploadPoster } from './admin'

const input = {
  title: 'Gig', description: 'A gig', venue: 'Hall', startsAt: gig.startsAt, capacity: 10,
}
const presigned = { url: 'https://s3.example/bucket', fields: { key: 'k', Policy: 'p' }, key: 'k' }
const path = `/api/events/${ gig.id }/poster`
const file = new File( [ 'bytes' ], 'poster.png', { type: 'image/png' } )

describe( 'admin api', () => {
  it( 'creates and updates events', async () => {
    stubFetch( {
      'POST /api/events': { status: 201, body: gig },
      [ `PATCH /api/events/${ gig.id }` ]: { body: gig },
    } )

    await expect( createEvent( input ) ).resolves.toEqual( gig )
    await expect( updateEvent( gig.id, { capacity: 5 } ) ).resolves.toEqual( gig )
  } )

  it( 'uploads a poster straight to S3, then confirms it', async () => {
    const fake = stubFetch( {
      [ `POST ${ path }` ]: { body: presigned },
      'POST https://s3.example/bucket': { status: 204 },
      [ `PUT ${ path }` ]: { body: gig },
    } )

    await expect( uploadPoster( gig.id, file ) ).resolves.toEqual( gig )

    expect( fake.mock.calls[ 0 ]?.[ 1 ]?.body ).toBe( '{"contentType":"image/png"}' )
    const form = fake.mock.calls[ 1 ]?.[ 1 ]?.body as FormData
    // S3 ignores anything after the file, so it has to be last.
    expect( [ ...form.keys() ] ).toEqual( [ 'key', 'Policy', 'file' ] )
    expect( fake.mock.calls[ 2 ]?.[ 1 ]?.body ).toBe( '{"key":"k"}' )
  } )

  it( 'does not confirm an upload S3 refused', async () => {
    const fake = stubFetch( {
      [ `POST ${ path }` ]: { body: presigned },
      'POST https://s3.example/bucket': { status: 403 },
    } )

    await expect( uploadPoster( gig.id, file ) ).rejects.toMatchObject( { code: 'UPLOAD_FAILED' } )
    expect( fake ).toHaveBeenCalledTimes( 2 )
  } )

  it.each( [
    [ new File( [ 'x' ], 'a.gif', { type: 'image/gif' } ), 'JPEG, PNG or WebP' ],
    [ new File( [ new Uint8Array( 5 * 1024 * 1024 + 1 ) ], 'a.png', { type: 'image/png' } ), '5 MB' ],
  ] )( 'refuses a file S3 would refuse, without asking', async ( bad, message ) => {
    const fake = stubFetch( {} )

    await expect( uploadPoster( gig.id, bad ) ).rejects.toThrow( message )
    expect( fake ).not.toHaveBeenCalled()
  } )
} )
