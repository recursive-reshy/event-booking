// Packages
import type { z } from 'zod'
// Local
import { AppError } from '#src/errors.js'

export const parseBody = <T>( schema: z.ZodType<T>, body: unknown ): T => {
  const result = schema.safeParse( body ?? {} )
  if( !result.success ) {
    const message = result.error.issues
      .map( ( issue ) => `${ issue.path.join( '.' ) || 'body' }: ${ issue.message }` )
      .join( '; ' )
    throw new AppError( 400, 'VALIDATION_ERROR', message )
  }
  return result.data
}
