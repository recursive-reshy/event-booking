// Packages
import {
  describe, expect, it, vi,
} from 'vitest'
// Local
import { createLogger } from '#src/logger.js'
import { createHealthService } from './healthService.js'

const logger = createLogger( 'silent' )

describe( 'healthService.check', () => {
  it( 'is true when the database answers', async () => {
    const healthRepo = { ping: vi.fn().mockResolvedValue( undefined ) }

    await expect( createHealthService( { healthRepo, logger } ).check() ).resolves.toBe( true )
    expect( healthRepo.ping ).toHaveBeenCalledOnce()
  } )

  it( 'is false, and logs why, when the database does not', async () => {
    const healthRepo = { ping: vi.fn().mockRejectedValue( new Error( 'refused' ) ) }
    const warn = vi.spyOn( logger, 'warn' )

    await expect( createHealthService( { healthRepo, logger } ).check() ).resolves.toBe( false )
    expect( warn ).toHaveBeenCalledOnce()
  } )
} )
