// Packages
import { Router } from 'express'
// Local
import { createHealthController } from '#src/controllers/healthController.js'
import type { HealthService } from '#src/services/healthService.js'

export const createHealthRouter = ( healthService: HealthService ): Router => {
  const router = Router()
  router.get( '/health', createHealthController( healthService ) )
  return router
}
