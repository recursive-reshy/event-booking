// Packages
import { createBookingRequestSchema } from '@event-booking/shared'
import type { RequestHandler } from 'express'
// Local
import { getAuth } from '#src/middleware/auth.js'
import type { BookingService } from '#src/services/bookingService.js'
import { parseBody } from './parseBody.js'

export type BookingController = Record<'create', RequestHandler>

export const createBookingController = (
  { bookingService }: { bookingService: BookingService },
): BookingController => ( {
  create: async ( req, res ) => {
    const input = parseBody( createBookingRequestSchema, req.body )
    res.status( 202 ).json( await bookingService.request( getAuth( res ).userId, input ) )
  },
} )
