import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { ReactElement } from 'react'
import { RegisterForm } from '../RegisterForm'
import { useRegister } from '../useSession'

export function RegisterPage(): ReactElement {
  const { mutate, error, isPending } = useRegister()

  return (
    <Stack spacing={ 2 } sx={ { maxWidth: 400, mx: 'auto' } }>
      <Typography variant="h4" component="h1">Create an account</Typography>
      <RegisterForm
        onSubmit={ ( account ) => { mutate( account ) } }
        error={ error?.message ?? null }
        isPending={ isPending }
      />
    </Stack>
  )
}
