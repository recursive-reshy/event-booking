// Packages
import express, { type Express } from 'express'
import type { Logger } from 'pino'
// Local
import { createAuthController } from './controllers/authController.js'
import { AppError } from './errors.js'
import { createRequireAuth } from './middleware/auth.js'
import { createErrorHandler } from './middleware/errorHandler.js'
import { createRequestLogger } from './middleware/requestLogger.js'
import { createAuthRouter } from './routes/authRoutes.js'
import { createHealthRouter } from './routes/healthRoutes.js'
import type { AuthService } from './services/authService.js'
import type { HealthService } from './services/healthService.js'
import type { TokenService } from './services/tokenService.js'

export type AppDependencies = {
  logger: Logger
  healthService: HealthService
  authService: AuthService
  tokenService: TokenService
  cookieSecure: boolean
}

export const createApp = ( {
  logger, healthService, authService, tokenService, cookieSecure,
}: AppDependencies ): Express => {
  const requireAuth = createRequireAuth( tokenService )
  const authController = createAuthController( { authService, cookieSecure } )

  const app = express()
  app.disable( 'x-powered-by' )
  app.use( createRequestLogger( logger ) )
  app.use( express.json() )

  app.use( '/api', createHealthRouter( healthService ) )
  app.use( '/api/auth', createAuthRouter( authController, requireAuth ) )

  app.use( '/api', () => {
    throw new AppError( 404, 'NOT_FOUND', 'Route not found' )
  } )

  app.use( createErrorHandler( logger ) )
  return app
}
