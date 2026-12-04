// Local
import { createApp } from './app.js'
import { config } from './config.js'
import { createDependencies } from './dependencies.js'
import { logger } from './logger.js'
import { prisma } from './repositories/prismaClient.js'
import { createShutdown } from './shutdown.js'

const app = createApp( createDependencies( config, logger ) )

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
