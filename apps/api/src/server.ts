// Local
import { createApp } from './app.js'
import { config } from './config.js'
import { logger } from './logger.js'
import { healthRepository } from './repositories/healthRepository.js'
import { prisma } from './repositories/prismaClient.js'
import { createHealthService } from './services/healthService.js'
import { createShutdown } from './shutdown.js'

const healthService = createHealthService( { healthRepo: healthRepository, logger } )
const app = createApp( { logger, healthService } )

const server = app.listen( config.PORT, ( error ) => {
  if( error ) {
    logger.fatal( { err: error }, 'could not listen' )
    process.exit( 1 )
  }
  logger.info( { port: config.PORT }, 'listening' )
} )

const shutdown = createShutdown( { server, logger, disconnect: () => prisma.$disconnect() } )

for( const signal of [ 'SIGTERM', 'SIGINT' ] as const ) {
  process.on( signal, () => {
    shutdown().catch( ( error: unknown ) => {
      logger.error( { err: error }, 'shutdown failed' )
      process.exit( 1 )
    } )
  } )
}
