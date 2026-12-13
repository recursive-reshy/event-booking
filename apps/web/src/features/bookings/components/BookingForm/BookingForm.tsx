import { MAX_TICKETS_PER_BOOKING } from '@event-booking/shared'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import type { FormEvent, ReactElement } from 'react'

type BookingFormProps = {
  seatsLeft: number
  onBook: ( quantity: number ) => void
  error: string | null
  isPending: boolean
}

export function BookingForm(
  { seatsLeft, onBook, error, isPending }: BookingFormProps,
): ReactElement {
  const max = Math.min( MAX_TICKETS_PER_BOOKING, seatsLeft )

  const handleSubmit = ( event: FormEvent<HTMLFormElement> ): void => {
    event.preventDefault()
    onBook( Number( new FormData( event.currentTarget ).get( 'quantity' ) ) )
  }

  return (
    <Stack component="form" spacing={ 2 } onSubmit={ handleSubmit } sx={ { maxWidth: 240 } }>
      { error && <Alert severity="error">{ error }</Alert> }
      <TextField
        select
        name="quantity"
        label="Tickets"
        defaultValue={ 1 }
        slotProps={ { select: { native: true } } }
      >
        { Array.from( { length: max }, ( _, index ) => index + 1 ).map( ( count ) => (
          <option key={ count } value={ count }>{ count }</option>
        ) ) }
      </TextField>
      <Button type="submit" variant="contained" disabled={ isPending }>Book</Button>
    </Stack>
  )
}
