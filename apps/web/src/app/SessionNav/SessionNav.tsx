import Button from '@mui/material/Button'
import type { ReactElement } from 'react'
import { Link as RouterLink } from 'react-router'
import { useMe } from '../useMe'
import { useLogOut } from '../useSession'

export function SessionNav(): ReactElement | null {
  const { data: user, isPending } = useMe()
  const logOut = useLogOut()

  if( isPending ) {
    return null
  }
  if( !user ) {
    return <Button component={ RouterLink } to="/sign-in" color="inherit">Sign in</Button>
  }
  return (
    <>
      { user.role === 'ADMIN' && (
        <Button component={ RouterLink } to="/admin" color="inherit">Manage events</Button>
      ) }
      <Button component={ RouterLink } to="/bookings" color="inherit">My bookings</Button>
      <Button color="inherit" onClick={ () => { logOut.mutate() } } disabled={ logOut.isPending }>
        Sign out
      </Button>
    </>
  )
}
