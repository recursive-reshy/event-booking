// Packages
import {
  userSchema, type LoginRequest, type RegisterRequest, type User,
} from '@event-booking/shared'
// Local
import { AppError } from '#src/errors.js'
import type { UserRecord, UserRepository } from '#src/repositories/userRepository.js'
import type { PasswordService } from './passwordService.js'
import type { TokenService } from './tokenService.js'

export type Session = { user: User, token: string }

export type AuthService = {
  register: ( input: RegisterRequest ) => Promise<Session>
  login: ( input: LoginRequest ) => Promise<Session>
  currentUser: ( userId: string ) => Promise<User>
}

type Dependencies = {
  userRepo: UserRepository
  passwords: PasswordService
  tokens: TokenService
}

export const createAuthService = ( { userRepo, passwords, tokens }: Dependencies ): AuthService => {
  // Parsing with the DTO schema strips the password hash.
  const startSession = async ( record: UserRecord ): Promise<Session> => ( {
    user: userSchema.parse( record ),
    token: await tokens.sign( { userId: record.id, role: record.role } ),
  } )
  let decoy: Promise<string> | undefined

  return {
    register: async ( { email, name, password } ) => {
      const passwordHash = await passwords.hash( password )
      const record = await userRepo.create( { email, name, passwordHash } )
      if( !record ) {
        throw new AppError( 409, 'EMAIL_TAKEN', 'That email is already registered' )
      }
      return startSession( record )
    },
    login: async ( { email, password } ) => {
      const record = await userRepo.findByEmail( email )
      // Compare even for an unknown email, so both failures take the same time.
      const hash = record?.passwordHash ?? await ( decoy ??= passwords.hash( 'decoy-password' ) )
      const matches = await passwords.verify( password, hash )
      if( !record || !matches ) {
        throw new AppError( 401, 'INVALID_CREDENTIALS', 'Wrong email or password' )
      }
      return startSession( record )
    },
    currentUser: async ( userId ) => {
      const record = await userRepo.findById( userId )
      if( !record ) {
        throw new AppError( 401, 'UNAUTHENTICATED', 'Please sign in' )
      }
      return userSchema.parse( record )
    },
  }
}
