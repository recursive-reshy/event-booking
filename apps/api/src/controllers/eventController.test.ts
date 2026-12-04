// Packages
import request from 'supertest'
import { describe, expect, it } from 'vitest'
// Local
import { createApp, type AppDependencies } from '#src/app.js'
import { appDependencies } from '#src/test-support/appDependencies.js'
import { eventDto } from '#src/test-support/eventDto.js'

const setup = (): { app: ReturnType<typeof createApp>, deps: AppDependencies } => {
  const deps = appDependencies()
  return { app: createApp( deps ), deps }
}

describe( 'GET /api/events', () => {
  it( 'returns the upcoming events without signing in', async () => {
    const response = await request( setup().app ).get( '/api/events' )

    expect( response.status ).toBe( 200 )
    expect( response.body ).toEqual( [ eventDto ] )
  } )
} )

describe( 'GET /api/events/:id', () => {
  it( 'returns one event', async () => {
    const { app, deps } = setup()

    const response = await request( app ).get( `/api/events/${ eventDto.id }` )

    expect( response.body ).toEqual( eventDto )
    expect( deps.eventService.get ).toHaveBeenCalledWith( eventDto.id )
  } )

  it( 'returns 404 for an id that is not a UUID, without calling the service', async () => {
    const { app, deps } = setup()

    const response = await request( app ).get( '/api/events/nope' )

    expect( response.status ).toBe( 404 )
    expect( response.body ).toMatchObject( { error: { code: 'EVENT_NOT_FOUND' } } )
    expect( deps.eventService.get ).not.toHaveBeenCalled()
  } )
} )
