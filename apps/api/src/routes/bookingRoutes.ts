// Packages
import { Router, type RequestHandler } from 'express'
// Local
import type { BookingController } from '#src/controllers/bookingController.js'

export const createBookingRouter = (
  controller: BookingController,
  requireAuth: RequestHandler,
): Router => {
  const router = Router()
  router.post( '/', requireAuth, controller.create )
  router.get( '/:id', requireAuth, controller.get )
  return router
}
