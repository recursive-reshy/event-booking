// Packages
import { GetObjectCommand, HeadObjectCommand, S3Client } from '@aws-sdk/client-s3'
import { createPresignedPost } from '@aws-sdk/s3-presigned-post'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import { POSTER_MAX_BYTES, type PosterContentType } from '@event-booking/shared'

const GET_TTL_SECONDS = 15 * 60
const POST_TTL_SECONDS = 5 * 60

// The role has no s3:ListBucket, so a missing object can come back as 403.
const MISSING_STATUSES: unknown[] = [ 404, 403 ]

const statusOf = ( error: unknown ): unknown =>
  ( error as { $metadata?: { httpStatusCode?: number } } ).$metadata?.httpStatusCode

export type PosterStorage = {
  exists: ( key: string ) => Promise<boolean>
  presignGet: ( key: string ) => Promise<string>
  presignPost: ( upload: { key: string, contentType: PosterContentType } ) =>
    Promise<{ url: string, fields: Record<string, string> }>
}

// Credentials come from the default chain: the instance role in AWS, dummies from .env locally.
export const createS3Client = (
  { region, endpoint }: { region: string, endpoint?: string | undefined },
): S3Client => new S3Client( {
  region,
  // LocalStack has no per-bucket host names, so address it by path.
  ...( endpoint ? { endpoint, forcePathStyle: true } : {} ),
} )

export const createPosterStorage = (
  { client, bucket }: { client: S3Client, bucket: string },
): PosterStorage => ( {
  exists: async ( key ) => {
    try {
      await client.send( new HeadObjectCommand( { Bucket: bucket, Key: key } ) )
      return true
    } catch( error ) {
      if( MISSING_STATUSES.includes( statusOf( error ) ) ) {
        return false
      }
      throw error
    }
  },
  presignGet: ( key ) => getSignedUrl(
    client,
    new GetObjectCommand( { Bucket: bucket, Key: key } ),
    { expiresIn: GET_TTL_SECONDS },
  ),
  // The browser sends the file straight to S3, which enforces these conditions itself.
  presignPost: ( { key, contentType } ) => createPresignedPost( client, {
    Bucket: bucket,
    Key: key,
    Fields: { 'Content-Type': contentType },
    Conditions: [
      [ 'content-length-range', 1, POSTER_MAX_BYTES ],
      [ 'eq', '$Content-Type', contentType ],
    ],
    Expires: POST_TTL_SECONDS,
  } ),
} )
