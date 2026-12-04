// Packages
import type { ErrorRequestHandler } from 'express'
import type { Logger } from 'pino'
// Local
import { AppError } from '#src/errors.js'

// Errors from Express's own parsers carry a 4xx status.
const isClientError = ( error: unknown ): error is Error & { status: number } =>
  error instanceof Error && 'status' in error && typeof error.status === 'number'
  && error.status >= 400 && error.status < 500

const toAppError = ( error: unknown ): AppError => {
  if( error instanceof AppError ) {
    return error
  }
  if( isClientError( error ) ) {
    return new AppError( error.status, 'BAD_REQUEST', 'The request could not be read' )
  }
  return new AppError( 500, 'INTERNAL_ERROR', 'Something went wrong' )
}

export const createErrorHandler = ( logger: Logger ): ErrorRequestHandler =>
  ( error: unknown, _req, res, next ) => {
    if( res.headersSent ) {
      next( error )
      return
    }
    const { status, code, message } = toAppError( error )
    if( status >= 500 ) {
      logger.error( { err: error }, 'request failed' )
    }
    res.status( status ).json( { error: { code, message } } )
  }
