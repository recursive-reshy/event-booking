// Node
import type { Server } from 'node:http'
// Packages
import type { Logger } from 'pino'

type Dependencies = {
  server: Server
  disconnect: () => Promise<void>
  logger: Logger
  graceMs?: number
}

// Stop accepting, let in-flight requests finish, then release the database.
export const createShutdown = ( {
  server, disconnect, logger, graceMs = 10_000,
}: Dependencies ): ( () => Promise<void> ) => {
  const run = async (): Promise<void> => {
    logger.info( 'shutting down' )
    const force = setTimeout( () => { server.closeAllConnections() }, graceMs )
    await new Promise<void>( ( resolve, reject ) => {
      server.close( ( error ) => { if( error ) { reject( error ) } else { resolve() } } )
    } )
    clearTimeout( force )
    await disconnect()
    logger.info( 'shut down' )
  }

  let running: Promise<void> | undefined
  return () => running ??= run()
}
