import Alert from '@mui/material/Alert'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { ReactElement } from 'react'
import { Loading } from '../../../../lib/components/Loading'
import { useEvents } from '../../hooks/useEvents'
import { EventList } from '../EventList'

export function EventsPage(): ReactElement {
  const { data: events, error } = useEvents()

  return (
    <Stack spacing={ 2 }>
      <Typography variant="h4" component="h1">Upcoming events</Typography>
      { error && <Alert severity="error">{ error.message }</Alert> }
      { events && <EventList events={ events } /> }
      { !events && !error && <Loading label="Loading events" /> }
    </Stack>
  )
}
