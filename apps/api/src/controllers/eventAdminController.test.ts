// Packages
import type { Role } from '@event-booking/shared'
import request from 'supertest'
import { describe, expect, it } from 'vitest'
// Local
import { createApp, type AppDependencies } from '#src/app.js'
import { appDependencies } from '#src/test-support/appDependencies.js'
import { eventDto } from '#src/test-support/eventDto.js'
import { cookieFor } from '#src/test-support/session.js'

const body = {
  title: 'Gig',
  description: 'A gig',
  venue: 'Hall',
  startsAt: '2030-01-02T19:00:00Z',
  capacity: 10,
}

type Send = { method: 'post' | 'patch', path: string, role?: Role, payload?: object }

const send = async ( { method, path, role, payload = body }: Send ): Promise<{
  response: request.Response
  deps: AppDependencies
}> => {
  const deps = appDependencies()
  const call = request( createApp( deps ) )[ method ]( path )
  if( role ) {
    call.set( 'Cookie', await cookieFor( deps, role ) )
  }
  return { response: await call.send( payload ), deps }
}

const routes = [
  { method: 'post', path: '/api/events' },
  { method: 'patch', path: `/api/events/${ eventDto.id }` },
] as const

describe.each( routes )( 'admin guard on $method $path', ( route ) => {
  it( 'returns 401 signed out and 403 for an ordinary user', async () => {
    expect( ( await send( route ) ).response.status ).toBe( 401 )
    expect( ( await send( { ...route, role: 'USER' } ) ).response.status ).toBe( 403 )
  } )

  it( 'returns 400 for an invalid body', async () => {
    const { response } = await send( { ...route, role: 'ADMIN', payload: { capacity: 0 } } )

    expect( response.status ).toBe( 400 )
  } )
} )

describe( 'POST /api/events', () => {
  it( 'returns 201 with the event', async () => {
    const { response, deps } = await send( {
      method: 'post', path: '/api/events', role: 'ADMIN',
    } )

    expect( response.status ).toBe( 201 )
    expect( response.body ).toEqual( eventDto )
    expect( deps.eventService.create ).toHaveBeenCalledWith( body )
  } )
} )

describe( 'PATCH /api/events/:id', () => {
  it( 'returns 200 with the event', async () => {
    const { response, deps } = await send( {
      method: 'patch',
      path: `/api/events/${ eventDto.id }`,
      role: 'ADMIN',
      payload: { capacity: 20 },
    } )

    expect( response.status ).toBe( 200 )
    expect( deps.eventService.update ).toHaveBeenCalledWith( eventDto.id, { capacity: 20 } )
  } )
} )
