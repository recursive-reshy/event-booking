// Packages
import type { RequestHandler } from 'express'
import type { Logger } from 'pino'

export const createRequestLogger = ( logger: Logger ): RequestHandler =>
  ( req, res, next ) => {
    const startedAt = performance.now()
    // Read now: routers rewrite req.path. The query string is left out on purpose.
    const [ path ] = req.originalUrl.split( '?' )
    res.on( 'finish', () => {
      logger.info( {
        method: req.method,
        path,
        status: res.statusCode,
        durationMs: Math.round( performance.now() - startedAt ),
      }, 'request' )
    } )
    next()
  }
