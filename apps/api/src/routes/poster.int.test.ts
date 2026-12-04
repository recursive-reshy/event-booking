// Packages
import { POSTER_MAX_BYTES, type PosterUpload } from '@event-booking/shared'
import request from 'supertest'
import {
  beforeEach, describe, expect, it,
} from 'vitest'
// Local
import { createApp } from '#src/app.js'
import { config } from '#src/config.js'
import { createDependencies } from '#src/dependencies.js'
import { createLogger } from '#src/logger.js'
import { cookieFor } from '#src/test-support/session.js'

const deps = createDependencies( config, createLogger( 'silent' ) )
const app = createApp( deps )
const bytes = Buffer.from( 'not really a png, S3 does not care' )

let cookie: string
let eventId: string

// What the browser does: a multipart form with the signed fields first and the file last.
const upload = async (
  { url, fields }: PosterUpload,
  file: Buffer<ArrayBuffer>,
  contentType = 'image/png',
): Promise<number> => {
  const form = new FormData()
  for( const [ name, value ] of Object.entries( { ...fields, 'Content-Type': contentType } ) ) {
    form.append( name, value )
  }
  form.append( 'file', new Blob( [ file ], { type: contentType } ), 'poster.png' )
  return ( await fetch( url, { method: 'POST', body: form } ) ).status
}

const startUpload = async (): Promise<PosterUpload> => {
  const response = await request( app ).post( `/api/events/${ eventId }/poster` )
    .set( 'Cookie', cookie ).send( { contentType: 'image/png' } )
  expect( response.status ).toBe( 200 )
  return response.body as PosterUpload
}

const confirm = ( key: string ): request.Test =>
  request( app ).put( `/api/events/${ eventId }/poster` ).set( 'Cookie', cookie ).send( { key } )

beforeEach( async () => {
  cookie = await cookieFor( deps, 'ADMIN' )
  const created = await request( app ).post( '/api/events' ).set( 'Cookie', cookie ).send( {
    title: 'Gig',
    description: 'A gig',
    venue: 'Hall',
    startsAt: new Date( Date.now() + 86_400_000 ).toISOString(),
    capacity: 10,
  } )
  eventId = ( created.body as { id: string } ).id
} )

describe( 'poster upload round trip', () => {
  it( 'uploads to the bucket, confirms and serves the same bytes', async () => {
    const presigned = await startUpload()

    expect( await upload( presigned, bytes ) ).toBe( 204 )
    expect( ( await confirm( presigned.key ) ).status ).toBe( 200 )

    const event = await request( app ).get( `/api/events/${ eventId }` )
    const { posterUrl } = event.body as { posterUrl: string }
    const downloaded = await fetch( posterUrl )
    expect( downloaded.status ).toBe( 200 )
    expect( Buffer.from( await downloaded.arrayBuffer() ) ).toEqual( bytes )
  } )

  it( 'will not confirm before the file is there', async () => {
    const { key } = await startUpload()

    const response = await confirm( key )

    expect( response.status ).toBe( 409 )
  } )

  it( 'has S3 reject a file over 5 MB', async () => {
    const presigned = await startUpload()

    const status = await upload( presigned, Buffer.alloc( POSTER_MAX_BYTES + 1 ) )

    expect( status ).toBe( 400 )
    expect( ( await confirm( presigned.key ) ).status ).toBe( 409 )
  } )

  it( 'has S3 reject a different content type from the one signed', async () => {
    const presigned = await startUpload()

    const status = await upload( presigned, bytes, 'text/html' )

    expect( status ).toBe( 403 )
  } )
} )
