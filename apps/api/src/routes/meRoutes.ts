// Packages
import { Router, type RequestHandler } from 'express'
// Local
import type { BookingController } from '#src/controllers/bookingController.js'

export const createMeRouter = (
  bookings: BookingController,
  requireAuth: RequestHandler,
): Router => {
  const router = Router()
  router.get( '/bookings', requireAuth, bookings.listMine )
  return router
}
