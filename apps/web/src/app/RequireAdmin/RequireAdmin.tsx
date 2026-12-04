import Alert from '@mui/material/Alert'
import type { ReactElement } from 'react'
import { Outlet } from 'react-router'
import { useMe } from '../useMe'

// Sits under RequireUser, so there is always a user here.
export function RequireAdmin(): ReactElement {
  const { data: user } = useMe()

  if( user?.role !== 'ADMIN' ) {
    return <Alert severity="error">Admins only</Alert>
  }
  return <Outlet />
}
