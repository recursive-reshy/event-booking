// Packages
import express, { type Express } from 'express'
import type { Logger } from 'pino'
// Local
import { AppError } from './errors.js'
import { createErrorHandler } from './middleware/errorHandler.js'
import { createRequestLogger } from './middleware/requestLogger.js'
import { createHealthRouter } from './routes/healthRoutes.js'
import type { HealthService } from './services/healthService.js'

export type AppDependencies = { logger: Logger, healthService: HealthService }

export const createApp = ( { logger, healthService }: AppDependencies ): Express => {
  const app = express()
  app.disable( 'x-powered-by' )
  app.use( createRequestLogger( logger ) )
  app.use( express.json() )

  app.use( '/api', createHealthRouter( healthService ) )
  app.use( '/api', () => {
    throw new AppError( 404, 'NOT_FOUND', 'Route not found' )
  } )

  app.use( createErrorHandler( logger ) )
  return app
}
