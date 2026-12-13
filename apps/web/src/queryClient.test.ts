import { describe, expect, it } from 'vitest'
import { ApiError } from './lib/apiError'
import { createQueryClient } from './queryClient'

const shouldRetry = ( failures: number, error: Error ): boolean => {
  const retry = createQueryClient().getDefaultOptions().queries?.retry
  return typeof retry === 'function' && retry( failures, error )
}

describe( 'createQueryClient', () => {
  it( 'does not retry what the server refused', () => {
    expect( shouldRetry( 0, new ApiError( 404, 'EVENT_NOT_FOUND', 'No' ) ) ).toBe( false )
  } )

  it( 'retries server and network failures twice', () => {
    expect( shouldRetry( 0, new ApiError( 503, 'UNKNOWN', 'No' ) ) ).toBe( true )
    expect( shouldRetry( 1, new ApiError( 0, 'NETWORK_ERROR', 'No' ) ) ).toBe( true )
    expect( shouldRetry( 2, new ApiError( 503, 'UNKNOWN', 'No' ) ) ).toBe( false )
  } )
} )
