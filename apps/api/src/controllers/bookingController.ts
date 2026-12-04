// Packages
import { createBookingRequestSchema } from '@event-booking/shared'
import type { RequestHandler } from 'express'
import { z } from 'zod'
// Local
import { getAuth } from '#src/middleware/auth.js'
import { bookingNotFound, type BookingService } from '#src/services/bookingService.js'
import { parseBody } from './parseBody.js'

export type BookingController = Record<'create' | 'get' | 'listMine', RequestHandler>

export const createBookingController = (
  { bookingService }: { bookingService: BookingService },
): BookingController => ( {
  create: async ( req, res ) => {
    const input = parseBody( createBookingRequestSchema, req.body )
    res.status( 202 ).json( await bookingService.request( getAuth( res ).userId, input ) )
  },
  get: async ( req, res ) => {
    // An id that is not a UUID can't match anything, and would upset the database.
    const id = z.uuid().safeParse( req.params.id )
    if( !id.success ) {
      throw bookingNotFound()
    }
    res.json( await bookingService.get( getAuth( res ).userId, id.data ) )
  },
  listMine: async ( _req, res ) => {
    res.json( await bookingService.listMine( getAuth( res ).userId ) )
  },
} )
