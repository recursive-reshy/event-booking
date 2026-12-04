// Packages
import {
  describe, expect, it, vi,
} from 'vitest'
// Local
import { eventDependencies, eventRecord } from '#src/test-support/events.js'
import { createPosterService } from './posterService.js'

const id = eventRecord.id
const fileId = '11111111-1111-4111-8111-111111111111'
const key = `posters/${ id }/${ fileId }.png`

describe( 'posterService.startUpload', () => {
  it.each( [
    [ 'image/jpeg', 'jpg' ],
    [ 'image/png', 'png' ],
    [ 'image/webp', 'webp' ],
  ] as const )( 'issues a fresh key under the event for %s', async ( contentType, extension ) => {
    const deps = eventDependencies()

    const upload = await createPosterService( deps ).startUpload( id, contentType )

    expect( upload.key ).toMatch( new RegExp( `^posters/${ id }/[0-9a-f-]{36}\\.${ extension }$` ) )
    expect( upload ).toMatchObject( { url: 'https://bucket/', fields: { a: 'b' } } )
    expect( deps.storage.presignPost ).toHaveBeenCalledWith( { key: upload.key, contentType } )
  } )

  it( 'throws 404 for an unknown event', async () => {
    const deps = eventDependencies()
    vi.mocked( deps.eventRepo.findById ).mockResolvedValue( null )

    await expect( createPosterService( deps ).startUpload( id, 'image/png' ) )
      .rejects.toMatchObject( { status: 404 } )
    expect( deps.storage.presignPost ).not.toHaveBeenCalled()
  } )
} )

describe( 'posterService.confirmUpload', () => {
  it( 'saves the key once the object is in the bucket', async () => {
    const deps = eventDependencies()
    vi.mocked( deps.eventRepo.setPosterKey )
      .mockResolvedValue( { ...eventRecord, posterKey: key } )

    const event = await createPosterService( deps ).confirmUpload( id, key )

    expect( deps.eventRepo.setPosterKey ).toHaveBeenCalledWith( id, key )
    expect( event.posterUrl ).toBe( `https://signed/${ key }` )
  } )

  it.each( [
    `posters/another-event/${ fileId }.png`,
    `posters/${ id }/../secret.png`,
    `posters/${ id }/${ fileId }.svg`,
    'releases/app.tgz',
  ] )( 'refuses the key %s', async ( bad ) => {
    const deps = eventDependencies()

    await expect( createPosterService( deps ).confirmUpload( id, bad ) )
      .rejects.toMatchObject( { status: 400, code: 'INVALID_POSTER_KEY' } )
    expect( deps.eventRepo.setPosterKey ).not.toHaveBeenCalled()
  } )

  it( 'throws 409 when nothing was uploaded', async () => {
    const deps = eventDependencies()
    vi.mocked( deps.storage.exists ).mockResolvedValue( false )

    await expect( createPosterService( deps ).confirmUpload( id, key ) )
      .rejects.toMatchObject( { status: 409, code: 'UPLOAD_NOT_FOUND' } )
    expect( deps.eventRepo.setPosterKey ).not.toHaveBeenCalled()
  } )
} )
