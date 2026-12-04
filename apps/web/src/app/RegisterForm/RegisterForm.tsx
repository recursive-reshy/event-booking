import type { RegisterRequest } from '@event-booking/shared'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import type { FormEvent, ReactElement } from 'react'

type RegisterFormProps = {
  onSubmit: ( account: RegisterRequest ) => void
  error: string | null
  isPending: boolean
}

export function RegisterForm( { onSubmit, error, isPending }: RegisterFormProps ): ReactElement {
  const handleSubmit = ( event: FormEvent<HTMLFormElement> ): void => {
    event.preventDefault()
    const form = new FormData( event.currentTarget )
    onSubmit( {
      name: String( form.get( 'name' ) ),
      email: String( form.get( 'email' ) ),
      password: String( form.get( 'password' ) ),
    } )
  }

  return (
    <Stack component="form" spacing={ 2 } onSubmit={ handleSubmit }>
      { error && <Alert severity="error">{ error }</Alert> }
      <TextField name="name" label="Name" autoComplete="name" required />
      <TextField name="email" type="email" label="Email" autoComplete="email" required />
      <TextField
        name="password"
        type="password"
        label="Password"
        autoComplete="new-password"
        helperText="At least 8 characters"
        slotProps={ { htmlInput: { minLength: 8 } } }
        required
      />
      <Button type="submit" variant="contained" disabled={ isPending }>Create account</Button>
    </Stack>
  )
}
