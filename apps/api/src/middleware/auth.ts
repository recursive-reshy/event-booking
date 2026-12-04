// Packages
import type { RequestHandler, Response } from 'express'
// Local
import { AppError } from '#src/errors.js'
import type { TokenClaims, TokenService } from '#src/services/tokenService.js'
import { readAuthCookie } from './authCookie.js'

const unauthenticated = (): AppError => new AppError( 401, 'UNAUTHENTICATED', 'Please sign in' )

const findAuth = ( res: Response ): TokenClaims | undefined =>
  res.locals.auth as TokenClaims | undefined

// For handlers behind requireAuth.
export const getAuth = ( res: Response ): TokenClaims => {
  const auth = findAuth( res )
  if( !auth ) {
    throw unauthenticated()
  }
  return auth
}

export const createRequireAuth = ( tokenService: TokenService ): RequestHandler =>
  async ( req, res, next ) => {
    const token = readAuthCookie( req.headers.cookie )
    const claims = token ? await tokenService.verify( token ) : null
    if( !claims ) {
      throw unauthenticated()
    }
    res.locals.auth = claims
    next()
  }

export const requireAdmin: RequestHandler = ( _req, res, next ) => {
  if( getAuth( res ).role !== 'ADMIN' ) {
    throw new AppError( 403, 'FORBIDDEN', 'Admins only' )
  }
  next()
}
