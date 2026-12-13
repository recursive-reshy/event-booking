import Alert from '@mui/material/Alert'
import type { ReactElement } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { Loading } from '../../lib/components/Loading'
import { useMe } from '../useMe'

export function RequireUser(): ReactElement {
  const { data: user, isPending, isError } = useMe()
  const { pathname } = useLocation()

  if( isPending ) {
    return <Loading label="Checking your sign-in" />
  }
  if( isError ) {
    return <Alert severity="error">Could not check your sign-in. Please reload.</Alert>
  }
  if( !user ) {
    return <Navigate to="/sign-in" replace state={ { from: pathname } } />
  }
  return <Outlet />
}
