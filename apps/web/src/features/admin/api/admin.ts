import {
  eventSchema, posterUploadRequestSchema, posterUploadSchema, POSTER_MAX_BYTES,
  type CreateEventRequest, type Event as EventItem, type PosterUpload,
  type UpdateEventRequest,
} from '@event-booking/shared'
import { ApiError } from '../../../lib/apiError'
import { request } from '../../../lib/request'

export const createEvent = ( body: CreateEventRequest ): Promise<EventItem> =>
  request( '/api/events', eventSchema, { method: 'POST', body } )

export const updateEvent = ( id: string, body: UpdateEventRequest ): Promise<EventItem> =>
  request( `/api/events/${ encodeURIComponent( id ) }`, eventSchema, { method: 'PATCH', body } )

// The file goes from the browser to S3: the signed fields first, the file last.
const sendToStorage = async ( { url, fields }: PosterUpload, file: File ): Promise<void> => {
  const form = new FormData()
  for( const [ name, value ] of Object.entries( fields ) ) {
    form.append( name, value )
  }
  form.append( 'file', file )
  const response = await fetch( url, { method: 'POST', body: form } ).catch( () => null )
  if( !response?.ok ) {
    throw new ApiError( response?.status ?? 0, 'UPLOAD_FAILED', 'The upload did not work' )
  }
}

// Checked here for a clear message; S3 and the API enforce the same rules themselves.
const checkFile = ( file: File ): { contentType: string } => {
  const type = posterUploadRequestSchema.safeParse( { contentType: file.type } )
  if( !type.success ) {
    throw new Error( 'Choose a JPEG, PNG or WebP image' )
  }
  if( file.size > POSTER_MAX_BYTES ) {
    throw new Error( 'The image must be 5 MB or smaller' )
  }
  return type.data
}

export const uploadPoster = async ( id: string, file: File ): Promise<EventItem> => {
  const body = checkFile( file )
  const path = `/api/events/${ encodeURIComponent( id ) }/poster`
  const upload = await request( path, posterUploadSchema, { method: 'POST', body } )
  await sendToStorage( upload, file )
  return request( path, eventSchema, { method: 'PUT', body: { key: upload.key } } )
}
