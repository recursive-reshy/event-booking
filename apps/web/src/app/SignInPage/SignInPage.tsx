import Link from '@mui/material/Link'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { ReactElement } from 'react'
import { Link as RouterLink, useLocation } from 'react-router'
import { SignInForm } from '../SignInForm'
import { useLogIn } from '../useSession'

export function SignInPage(): ReactElement {
  const { mutate, error, isPending } = useLogIn()
  const { state } = useLocation()

  return (
    <Stack spacing={ 2 } sx={ { maxWidth: 400, mx: 'auto' } }>
      <Typography variant="h4" component="h1">Sign in</Typography>
      <SignInForm
        onSubmit={ ( credentials ) => { mutate( credentials ) } }
        error={ error?.message ?? null }
        isPending={ isPending }
      />
      <Typography>
        New here?{ ' ' }
        <Link component={ RouterLink } to="/register" state={ state }>Create an account</Link>
      </Typography>
    </Stack>
  )
}
