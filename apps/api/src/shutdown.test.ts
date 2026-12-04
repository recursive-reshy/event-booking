// Node
import { createServer, type Server } from 'node:http'
// Packages
import {
  describe, expect, it, vi,
} from 'vitest'
// Local
import { createLogger } from './logger.js'
import { createShutdown } from './shutdown.js'

const logger = createLogger( 'silent' )

const listening = async (): Promise<Server> => {
  const server = createServer()
  await new Promise<void>( ( resolve ) => { server.listen( 0, resolve ) } )
  return server
}

describe( 'createShutdown', () => {
  it( 'closes the server before disconnecting the database', async () => {
    const server = await listening()
    const disconnect = vi.fn( () => {
      expect( server.listening ).toBe( false )
      return Promise.resolve()
    } )

    await createShutdown( { server, disconnect, logger } )()

    expect( disconnect ).toHaveBeenCalledOnce()
  } )

  it( 'runs once however many signals arrive', async () => {
    const disconnect = vi.fn().mockResolvedValue( undefined )
    const shutdown = createShutdown( { server: await listening(), disconnect, logger } )

    await Promise.all( [ shutdown(), shutdown() ] )

    expect( disconnect ).toHaveBeenCalledOnce()
  } )

  it( 'cuts connections still open after the grace period', async () => {
    const server = await listening()
    const closeAll = vi.spyOn( server, 'closeAllConnections' )
    vi.spyOn( server, 'close' ).mockImplementation( ( done ) => {
      closeAll.mockImplementation( () => { done?.() } )
      return server
    } )
    const disconnect = vi.fn().mockResolvedValue( undefined )

    await createShutdown( { server, disconnect, logger, graceMs: 5 } )()

    expect( closeAll ).toHaveBeenCalledOnce()
    expect( disconnect ).toHaveBeenCalledOnce()
    vi.restoreAllMocks()
    server.close()
  } )
} )
