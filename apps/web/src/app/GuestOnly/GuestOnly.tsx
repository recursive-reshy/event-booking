import type { ReactElement } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { returnPath } from '../returnPath'
import { useMe } from '../useMe'

// Sign-in pages: once someone is signed in, they move on.
export function GuestOnly(): ReactElement {
  const { data: user } = useMe()
  const { state } = useLocation()

  if( user ) {
    return <Navigate to={ returnPath( state ) } replace />
  }
  return <Outlet />
}
