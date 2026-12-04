// Packages
import type { Logger } from 'pino'
// Local
import type { AppDependencies } from './app.js'
import type { Config } from './config.js'
import { healthRepository } from './repositories/healthRepository.js'
import { userRepository } from './repositories/userRepository.js'
import { createAuthService } from './services/authService.js'
import { createHealthService } from './services/healthService.js'
import { passwordService } from './services/passwordService.js'
import { createTokenService } from './services/tokenService.js'

// The one place real repositories and services are wired together.
export const createDependencies = ( config: Config, logger: Logger ): AppDependencies => {
  const tokenService = createTokenService( { secret: config.JWT_SECRET } )
  return {
    logger,
    tokenService,
    cookieSecure: config.COOKIE_SECURE,
    healthService: createHealthService( { healthRepo: healthRepository, logger } ),
    authService: createAuthService( {
      userRepo: userRepository, passwords: passwordService, tokens: tokenService,
    } ),
  }
}
