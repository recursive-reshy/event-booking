// Packages
import { Router, type RequestHandler } from 'express'
// Local
import type { EventController } from '#src/controllers/eventController.js'
import type { PosterController } from '#src/controllers/posterController.js'

export const createEventRouter = (
  controller: EventController,
  posters: PosterController,
  adminOnly: RequestHandler[],
): Router => {
  const router = Router()
  router.get( '/', controller.list )
  router.get( '/:id', controller.get )
  router.post( '/', adminOnly, controller.create )
  router.patch( '/:id', adminOnly, controller.update )
  router.post( '/:id/poster', adminOnly, posters.startUpload )
  router.put( '/:id/poster', adminOnly, posters.confirmUpload )
  return router
}
