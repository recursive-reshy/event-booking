// Packages
import { roleSchema, type Role } from '@event-booking/shared'
import { jwtVerify, SignJWT } from 'jose'
import { z } from 'zod'

export type TokenClaims = { userId: string, role: Role }

export type TokenService = {
  sign: ( claims: TokenClaims ) => Promise<string>
  verify: ( token: string ) => Promise<TokenClaims | null>
}

export const TOKEN_TTL_SECONDS = 8 * 60 * 60

const payloadSchema = z.object( { sub: z.string(), role: roleSchema } )

// Stateless: any server with the same secret can verify a token.
export const createTokenService = ( { secret }: { secret: string } ): TokenService => {
  const key = new TextEncoder().encode( secret )
  return {
    sign: ( { userId, role } ) => new SignJWT( { role } )
      .setProtectedHeader( { alg: 'HS256' } )
      .setSubject( userId )
      .setIssuedAt()
      .setExpirationTime( `${ TOKEN_TTL_SECONDS }s` )
      .sign( key ),
    verify: async ( token ) => {
      try {
        const { payload } = await jwtVerify( token, key, { algorithms: [ 'HS256' ] } )
        const { sub, role } = payloadSchema.parse( payload )
        return { userId: sub, role }
      } catch{
        return null
      }
    },
  }
}
