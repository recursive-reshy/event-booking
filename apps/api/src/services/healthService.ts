// Packages
import type { Logger } from 'pino'
// Local
import type { HealthRepository } from '#src/repositories/healthRepository.js'

export type HealthService = { check: () => Promise<boolean> }

type Dependencies = { healthRepo: HealthRepository, logger: Logger }

export const createHealthService = ( { healthRepo, logger }: Dependencies ): HealthService => ( {
  check: async () => {
    try {
      await healthRepo.ping()
      return true
    } catch( error ) {
      logger.warn( { err: error }, 'database health check failed' )
      return false
    }
  },
} )
