// Packages
import { loginRequestSchema, registerRequestSchema } from '@event-booking/shared'
import type { CookieOptions, RequestHandler, Response } from 'express'
// Local
import { getAuth } from '#src/middleware/auth.js'
import { AUTH_COOKIE } from '#src/middleware/authCookie.js'
import type { AuthService, Session } from '#src/services/authService.js'
import { TOKEN_TTL_SECONDS } from '#src/services/tokenService.js'
import { parseBody } from './parseBody.js'

export type AuthController = Record<'register' | 'login' | 'logout' | 'me', RequestHandler>

type Dependencies = { authService: AuthService, cookieSecure: boolean }

export const createAuthController = (
  { authService, cookieSecure }: Dependencies,
): AuthController => {
  const cookie: CookieOptions = {
    httpOnly: true, sameSite: 'lax', secure: cookieSecure, path: '/',
  }
  const sendSession = ( res: Response, status: number, { user, token }: Session ): void => {
    res.cookie( AUTH_COOKIE, token, { ...cookie, maxAge: TOKEN_TTL_SECONDS * 1000 } )
    res.status( status ).json( user )
  }

  return {
    register: async ( req, res ) => {
      const input = parseBody( registerRequestSchema, req.body )
      sendSession( res, 201, await authService.register( input ) )
    },
    login: async ( req, res ) => {
      const input = parseBody( loginRequestSchema, req.body )
      sendSession( res, 200, await authService.login( input ) )
    },
    logout: ( _req, res ) => {
      res.clearCookie( AUTH_COOKIE, cookie )
      res.sendStatus( 204 )
    },
    me: async ( _req, res ) => {
      res.json( await authService.currentUser( getAuth( res ).userId ) )
    },
  }
}
