// Node
import { resolve } from 'node:path'
// Packages
import type { Logger } from 'pino'
// Local
import type { AppDependencies } from './app.js'
import { createPosterStorage, createS3Client } from './aws/s3.js'
import { createBookingQueue, createSqsClient } from './aws/sqs.js'
import type { Config } from './config.js'
import { bookingRepository } from './repositories/bookingRepository.js'
import { eventRepository } from './repositories/eventRepository.js'
import { healthRepository } from './repositories/healthRepository.js'
import { userRepository } from './repositories/userRepository.js'
import { createAuthService } from './services/authService.js'
import { createBookingService } from './services/bookingService.js'
import { createEventService } from './services/eventService.js'
import { createHealthService } from './services/healthService.js'
import { passwordService } from './services/passwordService.js'
import { createPosterService } from './services/posterService.js'
import { createTokenService } from './services/tokenService.js'

// The one place real repositories and services are wired together.
export const createDependencies = ( config: Config, logger: Logger ): AppDependencies => {
  const tokenService = createTokenService( { secret: config.JWT_SECRET } )
  const storage = createPosterStorage( {
    client: createS3Client( { region: config.AWS_REGION, endpoint: config.AWS_ENDPOINT_URL } ),
    bucket: config.S3_POSTERS_BUCKET,
  } )
  const queue = createBookingQueue( {
    client: createSqsClient( { region: config.AWS_REGION, endpoint: config.AWS_ENDPOINT_URL } ),
    queueUrl: config.SQS_BOOKING_QUEUE_URL,
  } )
  return {
    logger,
    tokenService,
    cookieSecure: config.COOKIE_SECURE,
    // Every way of starting the API runs it from apps/api.
    webDir: resolve( '../web/dist' ),
    healthService: createHealthService( { healthRepo: healthRepository, logger } ),
    authService: createAuthService( {
      userRepo: userRepository, passwords: passwordService, tokens: tokenService,
    } ),
    eventService: createEventService( { eventRepo: eventRepository, storage } ),
    posterService: createPosterService( { eventRepo: eventRepository, storage } ),
    bookingService: createBookingService( {
      bookingRepo: bookingRepository, eventRepo: eventRepository, queue,
    } ),
  }
}
