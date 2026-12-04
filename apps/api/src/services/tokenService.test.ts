// Packages
import {
  afterEach, describe, expect, it, vi,
} from 'vitest'
// Local
import { createTokenService } from './tokenService.js'

const secret = 'a-secret-that-is-at-least-32-characters'
const tokens = createTokenService( { secret } )
const claims = { userId: 'user-1', role: 'ADMIN' } as const

describe( 'tokenService', () => {
  afterEach( () => { vi.useRealTimers() } )

  it( 'reads back what it signed, with HS256', async () => {
    const token = await tokens.sign( claims )

    await expect( tokens.verify( token ) ).resolves.toEqual( claims )
    const header = Buffer.from( token.split( '.' )[ 0 ] ?? '', 'base64url' ).toString()
    expect( JSON.parse( header ) ).toEqual( { alg: 'HS256' } )
  } )

  it( 'accepts a token for 8 hours and no longer', async () => {
    vi.useFakeTimers( { now: new Date( '2030-01-01T00:00:00Z' ) } )
    const token = await tokens.sign( claims )

    vi.setSystemTime( new Date( '2030-01-01T07:59:00Z' ) )
    await expect( tokens.verify( token ) ).resolves.toEqual( claims )
    vi.setSystemTime( new Date( '2030-01-01T08:00:01Z' ) )
    await expect( tokens.verify( token ) ).resolves.toBeNull()
  } )

  it( 'rejects another secret, a changed token and rubbish', async () => {
    const other = createTokenService( { secret: 'another-secret-of-32-characters-or-more' } )
    const token = await tokens.sign( claims )

    await expect( tokens.verify( await other.sign( claims ) ) ).resolves.toBeNull()
    await expect( tokens.verify( `${ token }x` ) ).resolves.toBeNull()
    await expect( tokens.verify( 'rubbish' ) ).resolves.toBeNull()
  } )
} )
