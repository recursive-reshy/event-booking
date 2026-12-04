// Packages
import { describe, expect, it } from 'vitest'
// Local
import { userRepository } from './userRepository.js'

const input = { email: 'ada@example.com', name: 'Ada', passwordHash: 'hash' }

describe( 'userRepository', () => {
  it( 'creates a USER and finds it by email and id as a plain object', async () => {
    const created = await userRepository.create( input )

    expect( created ).toEqual( { id: expect.any( String ) as string, ...input, role: 'USER' } )
    await expect( userRepository.findByEmail( input.email ) ).resolves.toEqual( created )
    await expect( userRepository.findById( created?.id ?? '' ) ).resolves.toEqual( created )
  } )

  it( 'returns null for an email already taken', async () => {
    await userRepository.create( input )

    await expect( userRepository.create( input ) ).resolves.toBeNull()
  } )

  it( 'returns null when there is no such user', async () => {
    await expect( userRepository.findByEmail( 'nobody@example.com' ) ).resolves.toBeNull()
    await expect( userRepository.findById( '00000000-0000-4000-8000-000000000000' ) )
      .resolves.toBeNull()
  } )
} )
