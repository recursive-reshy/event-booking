// Packages
import type { Role } from '@event-booking/shared'
// Local
import { Prisma } from '#src/generated/prisma/client.js'
import { prisma } from './prismaClient.js'

export type UserRecord = {
  id: string
  email: string
  name: string
  role: Role
  passwordHash: string
}

export type NewUser = Pick<UserRecord, 'email' | 'name' | 'passwordHash'>

export type UserRepository = {
  // null when the email is already registered
  create: ( user: NewUser ) => Promise<UserRecord | null>
  findByEmail: ( email: string ) => Promise<UserRecord | null>
  findById: ( id: string ) => Promise<UserRecord | null>
}

const select = { id: true, email: true, name: true, role: true, passwordHash: true } as const

const isUniqueViolation = ( error: unknown ): boolean =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002'

export const userRepository: UserRepository = {
  create: async ( user ) => {
    try {
      return await prisma.user.create( { data: user, select } )
    } catch( error ) {
      if( isUniqueViolation( error ) ) {
        return null
      }
      throw error
    }
  },
  findByEmail: ( email ) => prisma.user.findUnique( { where: { email }, select } ),
  findById: ( id ) => prisma.user.findUnique( { where: { id }, select } ),
}
