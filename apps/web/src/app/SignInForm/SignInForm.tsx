import type { LoginRequest } from '@event-booking/shared'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import type { FormEvent, ReactElement } from 'react'

type SignInFormProps = {
  onSubmit: ( credentials: LoginRequest ) => void
  error: string | null
  isPending: boolean
}

export function SignInForm( { onSubmit, error, isPending }: SignInFormProps ): ReactElement {
  const handleSubmit = ( event: FormEvent<HTMLFormElement> ): void => {
    event.preventDefault()
    const form = new FormData( event.currentTarget )
    onSubmit( { email: String( form.get( 'email' ) ), password: String( form.get( 'password' ) ) } )
  }

  return (
    <Stack component="form" spacing={ 2 } onSubmit={ handleSubmit }>
      { error && <Alert severity="error">{ error }</Alert> }
      <TextField name="email" type="email" label="Email" autoComplete="email" required />
      <TextField
        name="password"
        type="password"
        label="Password"
        autoComplete="current-password"
        required
      />
      <Button type="submit" variant="contained" disabled={ isPending }>Sign in</Button>
    </Stack>
  )
}
