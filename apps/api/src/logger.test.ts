// Packages
import { describe, expect, it } from 'vitest'
// Local
import { createLogger, logger } from './logger.js'

const capture = (): { lines: string[], write: ( line: string ) => void } => {
  const lines: string[] = []
  return { lines, write: ( line ) => { lines.push( line ) } }
}

describe( 'createLogger', () => {
  it( 'writes one JSON line per entry at or above its level', () => {
    const output = capture()
    const log = createLogger( 'warn', output )

    log.info( 'ignored' )
    log.warn( { bookingId: 'b1' }, 'kept' )

    expect( output.lines ).toHaveLength( 1 )
    expect( JSON.parse( output.lines[ 0 ] ?? '' ) ).toMatchObject( {
      bookingId: 'b1',
      msg: 'kept',
    } )
  } )

  it( 'takes the level of the default logger from config', () => {
    expect( logger.level ).toBe( 'silent' )
  } )
} )
