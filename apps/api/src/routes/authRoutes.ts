// Packages
import { Router, type RequestHandler } from 'express'
// Local
import type { AuthController } from '#src/controllers/authController.js'

export const createAuthRouter = (
  controller: AuthController,
  requireAuth: RequestHandler,
): Router => {
  const router = Router()
  router.post( '/register', controller.register )
  router.post( '/login', controller.login )
  router.post( '/logout', requireAuth, controller.logout )
  router.get( '/me', requireAuth, controller.me )
  return router
}
