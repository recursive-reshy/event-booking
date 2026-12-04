import type { CreateEventRequest, Event as EventItem } from '@event-booking/shared'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import { useState, type FormEvent, type ReactElement } from 'react'
import { readEventForm, toLocalInput } from '../../eventFormValues'

type EventFormProps = {
  event?: EventItem
  submitLabel: string
  onSubmit: ( values: CreateEventRequest ) => void
  error: string | null
  isPending: boolean
}

export function EventForm(
  { event, submitLabel, onSubmit, error, isPending }: EventFormProps,
): ReactElement {
  const [ problem, setProblem ] = useState<string | null>( null )
  const message = problem ?? error

  const handleSubmit = ( submitted: FormEvent<HTMLFormElement> ): void => {
    submitted.preventDefault()
    const result = readEventForm( new FormData( submitted.currentTarget ) )
    setProblem( 'problem' in result ? result.problem : null )
    if( 'values' in result ) {
      onSubmit( result.values )
    }
  }

  return (
    <Stack component="form" spacing={ 2 } onSubmit={ handleSubmit }>
      { message && <Alert severity="error">{ message }</Alert> }
      <TextField name="title" label="Title" defaultValue={ event?.title } required />
      <TextField
        name="description"
        label="Description"
        defaultValue={ event?.description }
        multiline
        minRows={ 3 }
        required
      />
      <TextField name="venue" label="Venue" defaultValue={ event?.venue } required />
      <TextField
        name="startsAt"
        type="datetime-local"
        label="Starts"
        defaultValue={ event ? toLocalInput( event.startsAt ) : '' }
        slotProps={ { inputLabel: { shrink: true } } }
        required
      />
      <TextField
        name="capacity"
        type="number"
        label="Capacity"
        defaultValue={ event?.capacity }
        slotProps={ { htmlInput: { min: 1 } } }
        required
      />
      <Button type="submit" variant="contained" disabled={ isPending }>{ submitLabel }</Button>
    </Stack>
  )
}
