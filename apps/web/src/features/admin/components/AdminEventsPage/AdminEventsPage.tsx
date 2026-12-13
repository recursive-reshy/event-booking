import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { ReactElement } from 'react'
import { Link as RouterLink } from 'react-router'
import { Loading } from '../../../../lib/components/Loading'
import { useEvents } from '../../../events/hooks/useEvents'
import { AdminEventTable } from '../AdminEventTable'

export function AdminEventsPage(): ReactElement {
  const { data: events, error } = useEvents()

  return (
    <Stack spacing={ 2 }>
      <Typography variant="h4" component="h1">Manage events</Typography>
      <Button
        component={ RouterLink }
        to="/admin/events/new"
        variant="contained"
        sx={ { alignSelf: 'flex-start' } }
      >
        New event
      </Button>
      { error && <Alert severity="error">{ error.message }</Alert> }
      { events && <AdminEventTable events={ events } /> }
      { !events && !error && <Loading label="Loading events" /> }
    </Stack>
  )
}
