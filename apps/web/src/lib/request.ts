import { z } from 'zod'
import { ApiError } from './apiError'

export type RequestOptions = { method?: string, body?: unknown }

const errorSchema = z.object( {
  error: z.object( { code: z.string(), message: z.string() } ),
} )

const toApiError = async ( response: Response ): Promise<ApiError> => {
  const parsed = errorSchema.safeParse( await response.json().catch( () => null ) )
  const { code, message } = parsed.success
    ? parsed.data.error
    : { code: 'UNKNOWN', message: 'Something went wrong' }
  return new ApiError( response.status, code, message )
}

// For responses with nothing worth reading. Same origin, so the auth cookie goes along.
export const send = async ( url: string, { method, body }: RequestOptions = {} ):
  Promise<Response | undefined> => {
  let response: Response
  try {
    response = await fetch( url, {
      ...( method ? { method } : {} ),
      ...( body === undefined
        ? {}
        : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify( body ) } ),
    } )
  } catch {
    throw new ApiError( 0, 'NETWORK_ERROR', 'Could not reach the server' )
  }
  if( !response.ok ) {
    throw await toApiError( response )
  }
  return response.status === 204 ? undefined : response
}

export const request = async <T>(
  url: string,
  schema: z.ZodType<T>,
  options?: RequestOptions,
): Promise<T> => {
  const response = await send( url, options )
  return schema.parse( await response?.json() )
}
