import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import { ApiError } from './lib/apiError'
import { queryKeys } from './lib/queryKeys'

const MAX_RETRIES = 2

// A 4xx will be the same answer next time; only outages are worth another try.
const shouldRetry = ( failures: number, error: Error ): boolean => {
  const refused = error instanceof ApiError && error.status >= 400 && error.status < 500
  return !refused && failures < MAX_RETRIES
}

export const createQueryClient = (): QueryClient => {
  // A 401 anywhere means the session is gone: ask who we are, and the gate does the rest.
  const handleError = ( error: Error ): void => {
    if( error instanceof ApiError && error.status === 401 ) {
      void queryClient.invalidateQueries( { queryKey: queryKeys.me } )
    }
  }
  const queryClient: QueryClient = new QueryClient( {
    queryCache: new QueryCache( { onError: handleError } ),
    mutationCache: new MutationCache( { onError: handleError } ),
    defaultOptions: { queries: { retry: shouldRetry } },
  } )
  return queryClient
}
