// Local
import { config } from './config.js'
import { logger } from './logger.js'
import { prisma } from './repositories/prismaClient.js'
import { createWorker } from './workerDependencies.js'

const worker = createWorker( config, logger )

const fail = ( error: unknown ): void => {
  logger.fatal( { err: error }, 'worker failed' )
  process.exit( 1 )
}

logger.info( 'worker polling' )
worker.run()
  .then( async () => {
    await prisma.$disconnect()
    logger.info( 'worker stopped' )
  } )
  .catch( fail )

for( const signal of [ 'SIGTERM', 'SIGINT' ] as const ) {
  process.on( signal, () => {
    logger.info( 'stopping' )
    worker.stop().catch( fail )
  } )
}
