// Packages
import { describe, expect, it } from 'vitest'
// Local
import { passwordService } from './passwordService.js'

describe( 'passwordService', () => {
  it( 'hashes with a salt and verifies only the right password', async () => {
    const first = await passwordService.hash( 'correct-horse' )
    const second = await passwordService.hash( 'correct-horse' )

    expect( first ).not.toBe( second )
    expect( first ).not.toContain( 'correct-horse' )
    await expect( passwordService.verify( 'correct-horse', first ) ).resolves.toBe( true )
    await expect( passwordService.verify( 'wrong-horse', first ) ).resolves.toBe( false )
  } )
} )
