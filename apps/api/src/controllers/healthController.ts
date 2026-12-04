// Packages
import type { HealthResponse } from '@event-booking/shared'
import type { RequestHandler } from 'express'
// Local
import type { HealthService } from '#src/services/healthService.js'

export const createHealthController = ( healthService: HealthService ): RequestHandler =>
  async ( _req, res ) => {
    const healthy = await healthService.check()
    const body: HealthResponse = healthy
      ? { status: 'ok', database: 'up' }
      : { status: 'degraded', database: 'down' }
    res.status( healthy ? 200 : 503 ).json( body )
  }
