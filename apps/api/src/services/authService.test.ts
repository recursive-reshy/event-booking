// Packages
import {
  describe, expect, it, vi,
} from 'vitest'
// Local
import type { UserRecord, UserRepository } from '#src/repositories/userRepository.js'
import { createAuthService, type AuthService } from './authService.js'

const record: UserRecord = {
  id: '00000000-0000-4000-8000-000000000001',
  email: 'ada@example.com',
  name: 'Ada',
  role: 'USER',
  passwordHash: 'hashed:correct-horse',
}
const user = { id: record.id, email: record.email, name: record.name, role: record.role }
const credentials = { email: record.email, password: 'correct-horse' }

const setup = ( found: UserRecord | null = record ): {
  service: AuthService
  userRepo: UserRepository
  verify: ReturnType<typeof vi.fn>
} => {
  const userRepo = {
    create: vi.fn().mockResolvedValue( record ),
    findByEmail: vi.fn().mockResolvedValue( found ),
    findById: vi.fn().mockResolvedValue( found ),
  }
  const verify = vi.fn( ( password: string, hash: string ) =>
    Promise.resolve( hash === `hashed:${ password }` ) )
  const passwords = { hash: ( value: string ) => Promise.resolve( `hashed:${ value }` ), verify }
  const tokens = { sign: vi.fn().mockResolvedValue( 'signed' ), verify: vi.fn() }
  return { service: createAuthService( { userRepo, passwords, tokens } ), userRepo, verify }
}

describe( 'authService.register', () => {
  it( 'stores a hash, never the password, and returns the user with a token', async () => {
    const { service, userRepo } = setup()

    const result = await service.register( { ...credentials, name: 'Ada' } )

    expect( result ).toEqual( { user, token: 'signed' } )
    expect( userRepo.create ).toHaveBeenCalledWith( {
      email: record.email, name: 'Ada', passwordHash: 'hashed:correct-horse',
    } )
  } )

  it( 'throws 409 when the email is taken', async () => {
    const { service, userRepo } = setup()
    vi.mocked( userRepo.create ).mockResolvedValue( null )

    await expect( service.register( { ...credentials, name: 'Ada' } ) )
      .rejects.toMatchObject( { status: 409, code: 'EMAIL_TAKEN' } )
  } )
} )

describe( 'authService.login', () => {
  it( 'returns the user and a token for the right password', async () => {
    await expect( setup().service.login( credentials ) )
      .resolves.toEqual( { user, token: 'signed' } )
  } )

  it( 'gives the same 401 for a wrong password and an unknown email', async () => {
    const expected = { status: 401, code: 'INVALID_CREDENTIALS' }
    const unknown = setup( null )

    await expect( setup().service.login( { ...credentials, password: 'nope' } ) )
      .rejects.toMatchObject( expected )
    await expect( unknown.service.login( credentials ) ).rejects.toMatchObject( expected )
    // Still does the password work, so timing doesn't reveal which emails exist.
    expect( unknown.verify ).toHaveBeenCalledOnce()
  } )
} )

describe( 'authService.currentUser', () => {
  it( 'returns the user without the hash', async () => {
    await expect( setup().service.currentUser( record.id ) ).resolves.toEqual( user )
  } )

  it( 'throws 401 when the account no longer exists', async () => {
    await expect( setup( null ).service.currentUser( record.id ) )
      .rejects.toMatchObject( { status: 401 } )
  } )
} )
