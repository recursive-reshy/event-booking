import { fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderApp } from '../../test-support/renderApp'
import { stubFetch } from '../../test-support/stubFetch'
import { admin } from '../../test-support/users'
import { gig } from '../events/fixtures/events'

const me = { 'GET /api/auth/me': { body: admin } }
const read = { [ `GET /api/events/${ gig.id }` ]: { body: gig } }
const editPath = `/admin/events/${ gig.id }`
const label = ( text: string ): HTMLInputElement => screen.getByLabelText( new RegExp( text, 'i' ) )

describe( 'admin pages', () => {
  it( 'lists events to edit, reached from the top bar', async () => {
    stubFetch( { ...me, 'GET /api/events': { body: [ gig ] } } )
    const { user } = renderApp( '/' )

    await user.click( await screen.findByRole( 'link', { name: 'Manage events' } ) )

    const edit = await screen.findByRole( 'link', { name: 'Edit Indie Night' } )
    expect( edit.getAttribute( 'href' ) ).toBe( editPath )
    expect( screen.getByRole( 'link', { name: 'New event' } ) ).toBeDefined()
  } )

  it( 'creates an event and moves on to its page to add a poster', async () => {
    const fake = stubFetch( { ...me, ...read, 'POST /api/events': { status: 201, body: gig } } )
    const { user, router } = renderApp( '/admin/events/new' )

    await user.type( await screen.findByLabelText( /title/i ), 'Indie Night' )
    await user.type( label( 'description' ), 'Three bands.' )
    await user.type( label( 'venue' ), 'Sunflower Lounge' )
    fireEvent.change( label( 'starts' ), { target: { value: '2030-06-15T19:00' } } )
    await user.type( label( 'capacity' ), '100' )
    await user.click( screen.getByRole( 'button', { name: 'Create event' } ) )

    await waitFor( () => { expect( router.state.location.pathname ).toBe( editPath ) } )
    const sent = fake.mock.calls.find( ( [ , init ] ) => init?.method === 'POST' )?.[ 1 ]?.body
    expect( JSON.parse( String( sent ) ) ).toEqual( {
      title: 'Indie Night',
      description: 'Three bands.',
      venue: 'Sunflower Lounge',
      startsAt: new Date( '2030-06-15T19:00' ).toISOString(),
      capacity: 100,
    } )
  } )

  it( 'saves changes to an event', async () => {
    const fake = stubFetch( {
      ...me, ...read, [ `PATCH /api/events/${ gig.id }` ]: { body: gig },
    } )
    const { user } = renderApp( editPath )

    await user.clear( await screen.findByLabelText( /venue/i ) )
    await user.type( label( 'venue' ), 'New Hall' )
    await user.click( screen.getByRole( 'button', { name: 'Save changes' } ) )

    expect( await screen.findByText( 'Saved' ) ).toBeDefined()
    expect( fake ).toHaveBeenCalledWith( `/api/events/${ gig.id }`, expect.objectContaining( {
      method: 'PATCH', body: expect.stringContaining( '"venue":"New Hall"' ) as string,
    } ) )
  } )

  it( 'shows why a change was refused', async () => {
    const message = 'Capacity cannot be less than the seats already booked'
    stubFetch( {
      ...me,
      ...read,
      [ `PATCH /api/events/${ gig.id }` ]: {
        status: 409, body: { error: { code: 'CAPACITY_BELOW_BOOKED', message } },
      },
    } )
    const { user } = renderApp( editPath )

    await user.click( await screen.findByRole( 'button', { name: 'Save changes' } ) )

    expect( ( await screen.findByRole( 'alert' ) ).textContent ).toContain( message )
  } )

  it( 'uploads a poster', async () => {
    const path = `/api/events/${ gig.id }/poster`
    stubFetch( {
      ...me,
      ...read,
      [ `POST ${ path }` ]: { body: { url: 'https://s3.example/b', fields: {}, key: 'k' } },
      'POST https://s3.example/b': { status: 204 },
      [ `PUT ${ path }` ]: { body: gig },
    } )
    const { user } = renderApp( editPath )

    const file = new File( [ 'bytes' ], 'poster.png', { type: 'image/png' } )
    await user.upload( await screen.findByLabelText( 'Poster image' ), file )
    // jsdom calls a file input empty even after an upload, so a click would be blocked by
    // "required"; browsers don't. Submit the form directly.
    const form = screen.getByRole( 'button', { name: 'Upload poster' } ).closest( 'form' )
    fireEvent.submit( form as HTMLFormElement )

    expect( await screen.findByText( 'Poster uploaded' ) ).toBeDefined()
  } )
} )
