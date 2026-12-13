// Packages
import express, { type Express } from 'express'
import type { Logger } from 'pino'
// Local
import { createAuthController } from './controllers/authController.js'
import { createBookingController } from './controllers/bookingController.js'
import { createEventController } from './controllers/eventController.js'
import { createPosterController } from './controllers/posterController.js'
import { AppError } from './errors.js'
import { createRequireAuth, requireAdmin } from './middleware/auth.js'
import { createErrorHandler } from './middleware/errorHandler.js'
import { createRequestLogger } from './middleware/requestLogger.js'
import { createAuthRouter } from './routes/authRoutes.js'
import { createBookingRouter } from './routes/bookingRoutes.js'
import { createEventRouter } from './routes/eventRoutes.js'
import { createHealthRouter } from './routes/healthRoutes.js'
import { createMeRouter } from './routes/meRoutes.js'
import { createWebRouter } from './routes/webRoutes.js'
import type { AuthService } from './services/authService.js'
import type { BookingService } from './services/bookingService.js'
import type { EventService } from './services/eventService.js'
import type { HealthService } from './services/healthService.js'
import type { PosterService } from './services/posterService.js'
import type { TokenService } from './services/tokenService.js'

export type AppDependencies = {
  logger: Logger
  healthService: HealthService
  authService: AuthService
  eventService: EventService
  posterService: PosterService
  bookingService: BookingService
  tokenService: TokenService
  cookieSecure: boolean
  // The built web app. Unset in tests that only use the API.
  webDir?: string
}

export const createApp = ( {
  logger, healthService, authService, eventService, posterService, bookingService,
  tokenService, cookieSecure, webDir,
}: AppDependencies ): Express => {
  const requireAuth = createRequireAuth( tokenService )
  const adminOnly = [ requireAuth, requireAdmin ]
  const authController = createAuthController( { authService, cookieSecure } )

  const eventController = createEventController( { eventService } )
  const posterController = createPosterController( { posterService } )
  const bookingController = createBookingController( { bookingService } )

  const app = express()
  app.disable( 'x-powered-by' )
  app.use( createRequestLogger( logger ) )
  app.use( express.json() )

  app.use( '/api', createHealthRouter( healthService ) )
  app.use( '/api/auth', createAuthRouter( authController, requireAuth ) )
  app.use( '/api/events', createEventRouter( eventController, posterController, adminOnly ) )
  app.use( '/api/bookings', createBookingRouter( bookingController, requireAuth ) )
  app.use( '/api/me', createMeRouter( bookingController, requireAuth ) )

  app.use( '/api', () => {
    throw new AppError( 404, 'NOT_FOUND', 'Route not found' )
  } )

  if( webDir ) {
    app.use( createWebRouter( webDir ) )
  }

  app.use( createErrorHandler( logger ) )
  return app
}
