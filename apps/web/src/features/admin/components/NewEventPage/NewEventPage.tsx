import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { ReactElement } from 'react'
import { useCreateEvent } from '../../hooks/useSaveEvent'
import { EventForm } from '../EventForm'

export function NewEventPage(): ReactElement {
  const { mutate, error, isPending } = useCreateEvent()

  return (
    <Stack spacing={ 2 } sx={ { maxWidth: 600 } }>
      <Typography variant="h4" component="h1">New event</Typography>
      <EventForm
        submitLabel="Create event"
        onSubmit={ ( values ) => { mutate( values ) } }
        error={ error?.message ?? null }
        isPending={ isPending }
      />
    </Stack>
  )
}
