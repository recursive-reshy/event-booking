// Packages
import { compare, hash } from 'bcryptjs'

const ROUNDS = 10

export type PasswordService = {
  hash: ( password: string ) => Promise<string>
  verify: ( password: string, passwordHash: string ) => Promise<boolean>
}

export const passwordService: PasswordService = {
  hash: ( password ) => hash( password, ROUNDS ),
  verify: ( password, passwordHash ) => compare( password, passwordHash ),
}
