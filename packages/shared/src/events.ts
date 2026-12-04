import { z } from 'zod'

export const POSTER_CONTENT_TYPES = [ 'image/jpeg', 'image/png', 'image/webp' ] as const
export const POSTER_MAX_BYTES = 5 * 1024 * 1024

const text = ( max: number ): z.ZodString => z.string().trim().min( 1 ).max( max )

const eventFields = {
  title: text( 120 ),
  description: text( 2000 ),
  venue: text( 120 ),
  startsAt: z.iso.datetime( { offset: true } ),
  capacity: z.number().int().min( 1 ).max( 100_000 ),
}

export const createEventRequestSchema = z.object( eventFields )

// Unknown fields are stripped first, so a change with nothing editable is refused.
export const updateEventRequestSchema = z.object( eventFields ).partial()
  .refine( ( changes ) => Object.keys( changes ).length > 0, 'Nothing to change' )

export const eventSchema = z.object( {
  ...eventFields,
  id: z.uuid(),
  seatsLeft: z.number().int().min( 0 ),
  posterUrl: z.url().nullable(),
} )

export const posterUploadRequestSchema = z.object( {
  contentType: z.enum( POSTER_CONTENT_TYPES ),
} )

export const posterUploadSchema = z.object( {
  url: z.url(),
  fields: z.record( z.string(), z.string() ),
  key: z.string(),
} )

export const posterConfirmRequestSchema = z.object( { key: z.string().min( 1 ).max( 200 ) } )

export type CreateEventRequest = z.infer<typeof createEventRequestSchema>
export type UpdateEventRequest = z.infer<typeof updateEventRequestSchema>
export type Event = z.infer<typeof eventSchema>
export type PosterUploadRequest = z.infer<typeof posterUploadRequestSchema>
export type PosterUpload = z.infer<typeof posterUploadSchema>
export type PosterContentType = PosterUploadRequest[ 'contentType' ]
