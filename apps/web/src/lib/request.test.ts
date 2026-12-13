import { describe, expect, it, vi } from 'vitest'
import { z } from 'zod'
import { stubFetch } from '../test-support/stubFetch'
import { ApiError } from './apiError'
import { request, send } from './request'

const schema = z.object( { name: z.string() } )

describe( 'request', () => {
  it( 'returns the body parsed by the schema', async () => {
    stubFetch( { 'GET /api/thing': { body: { name: 'Gig', extra: 1 } } } )

    await expect( request( '/api/thing', schema ) ).resolves.toEqual( { name: 'Gig' } )
  } )

  it( 'sends a JSON body with the method given', async () => {
    const fake = stubFetch( { 'POST /api/thing': { body: { name: 'Gig' } } } )

    await request( '/api/thing', schema, { method: 'POST', body: { a: 1 } } )

    expect( fake ).toHaveBeenCalledWith( '/api/thing', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"a":1}',
    } )
  } )

  it( 'throws the API error code and message', async () => {
    stubFetch( {
      'GET /api/thing': { status: 409, body: { error: { code: 'SOLD_OUT', message: 'Full' } } },
    } )

    const failure = request( '/api/thing', schema )

    await expect( failure ).rejects.toBeInstanceOf( ApiError )
    await expect( failure ).rejects
      .toMatchObject( { status: 409, code: 'SOLD_OUT', message: 'Full' } )
  } )

  it( 'still throws an ApiError when the error body is not JSON from the API', async () => {
    vi.stubGlobal( 'fetch', () => Promise.resolve( new Response( '<html>', { status: 502 } ) ) )

    await expect( request( '/api/thing', schema ) )
      .rejects.toMatchObject( { status: 502, code: 'UNKNOWN' } )
  } )

  it( 'reports an unreachable server', async () => {
    vi.stubGlobal( 'fetch', () => Promise.reject( new TypeError( 'offline' ) ) )

    await expect( request( '/api/thing', schema ) )
      .rejects.toMatchObject( { status: 0, code: 'NETWORK_ERROR' } )
  } )

  it( 'rejects a body the schema does not accept', async () => {
    stubFetch( { 'GET /api/thing': { body: { name: 3 } } } )

    await expect( request( '/api/thing', schema ) ).rejects.toThrow()
  } )
} )

describe( 'send', () => {
  it( 'resolves for an empty 204', async () => {
    stubFetch( { 'POST /api/logout': { status: 204 } } )

    await expect( send( '/api/logout', { method: 'POST' } ) ).resolves.toBeUndefined()
  } )
} )
