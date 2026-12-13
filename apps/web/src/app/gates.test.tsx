import { screen } from '@testing-library/react'
import type { RouteObject } from 'react-router'
import { describe, expect, it } from 'vitest'
import { ApiError } from '../lib/apiError'
import { renderApp } from '../test-support/renderApp'
import { stubFetch } from '../test-support/stubFetch'
import { admin, alice, signedOut } from '../test-support/users'
import { RequireAdmin } from './RequireAdmin'
import { RequireUser } from './RequireUser'

const routes: RouteObject[] = [
  {
    Component: RequireUser,
    children: [
      { path: '/private', element: <p>Private page</p> },
      { Component: RequireAdmin, children: [ { path: '/admin', element: <p>Admin page</p> } ] },
    ],
  },
  { path: '/sign-in', element: <p>Sign-in page</p> },
]

describe( 'auth gate', () => {
  it( 'sends a visitor to sign in, remembering where they were going', async () => {
    stubFetch( { 'GET /api/auth/me': signedOut } )

    const { router } = renderApp( '/private', routes )

    expect( await screen.findByText( 'Sign-in page' ) ).toBeDefined()
    expect( router.state.location.state ).toEqual( { from: '/private' } )
  } )

  it( 'says when it cannot tell who is signed in', async () => {
    stubFetch( { 'GET /api/auth/me': { status: 500 } } )

    renderApp( '/private', routes )

    expect( ( await screen.findByRole( 'alert' ) ).textContent )
      .toContain( 'Could not check your sign-in' )
  } )

  it( 'keeps admin pages from other users', async () => {
    stubFetch( { 'GET /api/auth/me': { body: alice } } )

    renderApp( '/admin', routes )

    expect( ( await screen.findByRole( 'alert' ) ).textContent ).toContain( 'Admins only' )
    expect( screen.queryByText( 'Admin page' ) ).toBeNull()
  } )

  it( 'lets an admin in', async () => {
    stubFetch( { 'GET /api/auth/me': { body: admin } } )

    renderApp( '/admin', routes )

    expect( await screen.findByText( 'Admin page' ) ).toBeDefined()
  } )

  it( 'shows sign-in once any request is answered 401', async () => {
    let session = true
    stubFetch( { 'GET /api/auth/me': () => session ? { body: alice } : signedOut } )
    const { queryClient } = renderApp( '/private', routes )
    await screen.findByText( 'Private page' )

    session = false
    await queryClient.fetchQuery( {
      queryKey: [ 'anything' ],
      queryFn: () => Promise.reject( new ApiError( 401, 'UNAUTHENTICATED', 'Please sign in' ) ),
    } ).catch( () => {} )

    expect( await screen.findByText( 'Sign-in page' ) ).toBeDefined()
  } )
} )
