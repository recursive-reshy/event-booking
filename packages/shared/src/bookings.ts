import { z } from 'zod'
import { eventSchema } from './events.js'

export const MAX_TICKETS_PER_BOOKING = 4

export const bookingStatusSchema = z.enum( [ 'PENDING', 'CONFIRMED', 'FAILED' ] )
export const bookingFailureReasonSchema = z.enum( [ 'SOLD_OUT' ] )

export const createBookingRequestSchema = z.object( {
  eventId: z.uuid(),
  quantity: z.number().int().min( 1 ).max( MAX_TICKETS_PER_BOOKING ),
} )

// The 202 answer: the worker decides the outcome later.
export const bookingAcceptedSchema = z.object( {
  id: z.uuid(),
  status: z.literal( 'PENDING' ),
} )

export const bookingSchema = z.object( {
  id: z.uuid(),
  quantity: createBookingRequestSchema.shape.quantity,
  status: bookingStatusSchema,
  failureReason: bookingFailureReasonSchema.nullable(),
  createdAt: z.iso.datetime(),
  event: eventSchema.pick( { id: true, title: true, venue: true, startsAt: true } ),
} )

export type BookingStatus = z.infer<typeof bookingStatusSchema>
export type BookingFailureReason = z.infer<typeof bookingFailureReasonSchema>
export type CreateBookingRequest = z.infer<typeof createBookingRequestSchema>
export type BookingAccepted = z.infer<typeof bookingAcceptedSchema>
export type Booking = z.infer<typeof bookingSchema>
