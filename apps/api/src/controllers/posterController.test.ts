// Packages
import type { Role } from '@event-booking/shared'
import request from 'supertest'
import {
  describe, expect, it, vi,
} from 'vitest'
// Local
import { createApp, type AppDependencies } from '#src/app.js'
import { appDependencies } from '#src/test-support/appDependencies.js'
import { eventDto } from '#src/test-support/eventDto.js'
import { cookieFor } from '#src/test-support/session.js'

const path = `/api/events/${ eventDto.id }/poster`
const upload = { url: 'https://bucket.example/', fields: { key: 'k' }, key: 'k' }

const setup = async ( role: Role ): Promise<{
  deps: AppDependencies
  send: ( method: 'post' | 'put', body: object ) => Promise<request.Response>
}> => {
  const deps = appDependencies( {
    posterService: {
      startUpload: vi.fn().mockResolvedValue( upload ),
      confirmUpload: vi.fn().mockResolvedValue( eventDto ),
    },
  } )
  const cookie = await cookieFor( deps, role )
  const app = createApp( deps )
  return {
    deps,
    send: async ( method, body ) =>
      request( app )[ method ]( path ).set( 'Cookie', cookie ).send( body ),
  }
}

describe( 'POST /api/events/:id/poster', () => {
  it( 'returns the presigned POST', async () => {
    const { deps, send } = await setup( 'ADMIN' )

    const response = await send( 'post', { contentType: 'image/png' } )

    expect( response.status ).toBe( 200 )
    expect( response.body ).toEqual( upload )
    expect( deps.posterService.startUpload ).toHaveBeenCalledWith( eventDto.id, 'image/png' )
  } )

  it( 'returns 400 for a type that is not an accepted image', async () => {
    const { send } = await setup( 'ADMIN' )

    expect( ( await send( 'post', { contentType: 'text/html' } ) ).status ).toBe( 400 )
  } )
} )

describe( 'PUT /api/events/:id/poster', () => {
  it( 'confirms the upload and returns the event', async () => {
    const { deps, send } = await setup( 'ADMIN' )

    const response = await send( 'put', { key: 'k' } )

    expect( response.body ).toEqual( eventDto )
    expect( deps.posterService.confirmUpload ).toHaveBeenCalledWith( eventDto.id, 'k' )
  } )
} )

describe( 'poster routes for an ordinary user', () => {
  it( 'are forbidden', async () => {
    const { send } = await setup( 'USER' )

    expect( ( await send( 'post', { contentType: 'image/png' } ) ).status ).toBe( 403 )
    expect( ( await send( 'put', { key: 'k' } ) ).status ).toBe( 403 )
  } )
} )
