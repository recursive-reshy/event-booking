// Packages
import {
  describe, expect, it, vi,
} from 'vitest'
// Local
import { createPosterStorage, createS3Client } from './s3.js'

// Presigning is pure signing: no network. The credentials are dummies.
const client = createS3Client( { region: 'ap-southeast-1' } )
client.config.credentials = () => Promise.resolve( { accessKeyId: 'x', secretAccessKey: 'y' } )
const storage = createPosterStorage( { client, bucket: 'group3-event-posters' } )

describe( 'posterStorage.presignGet', () => {
  it( 'signs a 15 minute GET for the object in the configured bucket', async () => {
    const url = new URL( await storage.presignGet( 'posters/e1/a.png' ) )

    expect( url.host ).toBe( 'group3-event-posters.s3.ap-southeast-1.amazonaws.com' )
    expect( url.pathname ).toBe( '/posters/e1/a.png' )
    expect( url.searchParams.get( 'X-Amz-Expires' ) ).toBe( '900' )
    expect( url.searchParams.has( 'X-Amz-Signature' ) ).toBe( true )
  } )
} )

describe( 'createS3Client', () => {
  it( 'uses path-style addresses only with a custom endpoint', async () => {
    const local = createS3Client( {
      region: 'ap-southeast-1', endpoint: 'http://localhost:4566',
    } )

    expect( local.config.forcePathStyle ).toBe( true )
    expect( client.config.forcePathStyle ).toBe( false )
    await expect( local.config.endpoint?.() ).resolves.toMatchObject( { port: 4566 } )
  } )
} )

describe( 'posterStorage.presignPost', () => {
  it( 'signs a policy limiting key, content type and size for 5 minutes', async () => {
    const before = Date.now()

    const { url, fields } = await storage.presignPost( {
      key: 'posters/e1/a.png', contentType: 'image/png',
    } )

    const policy = JSON.parse( Buffer.from( fields.Policy ?? '', 'base64' ).toString() ) as {
      expiration: string
      conditions: unknown[]
    }
    expect( url ).toBe( 'https://group3-event-posters.s3.ap-southeast-1.amazonaws.com/' )
    expect( fields ).toMatchObject( { 'key': 'posters/e1/a.png', 'Content-Type': 'image/png' } )
    expect( policy.conditions ).toContainEqual( [ 'content-length-range', 1, 5_242_880 ] )
    expect( policy.conditions ).toContainEqual( [ 'eq', '$Content-Type', 'image/png' ] )
    expect( policy.conditions ).toContainEqual( { key: 'posters/e1/a.png' } )
    const lifetime = Date.parse( policy.expiration ) - before
    expect( lifetime ).toBeGreaterThan( 290_000 )
    expect( lifetime ).toBeLessThanOrEqual( 301_000 )
  } )
} )

const s3Error = ( status: number ): Error =>
  Object.assign( new Error( 'S3 said no' ), { $metadata: { httpStatusCode: status } } )

const headReturning = ( outcome: Promise<object> ): void => {
  // send is overloaded (promise or callback), which the mock's types can't express.
  vi.spyOn( client, 'send' ).mockReturnValue( outcome as never )
}

describe( 'posterStorage.exists', () => {
  it( 'is true when the object is there', async () => {
    headReturning( Promise.resolve( {} ) )

    await expect( storage.exists( 'posters/e1/a.png' ) ).resolves.toBe( true )
  } )

  // Without s3:ListBucket, S3 answers 403 rather than 404 for a missing object.
  it.each( [ 404, 403 ] )( 'is false on %i', async ( status ) => {
    headReturning( Promise.reject( s3Error( status ) ) )

    await expect( storage.exists( 'posters/e1/a.png' ) ).resolves.toBe( false )
  } )

  it( 'passes any other failure on', async () => {
    headReturning( Promise.reject( s3Error( 500 ) ) )

    await expect( storage.exists( 'posters/e1/a.png' ) ).rejects.toThrow( 'S3 said no' )
  } )
} )
