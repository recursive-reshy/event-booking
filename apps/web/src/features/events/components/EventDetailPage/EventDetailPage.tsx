import Alert from '@mui/material/Alert'
import Stack from '@mui/material/Stack'
import type { ReactElement } from 'react'
import { Loading } from '../../../../lib/components/Loading'
import { BookingPanel } from '../../../bookings/components/BookingPanel'
import { useRouteEvent } from '../../hooks/useRouteEvent'
import { EventDetail } from '../EventDetail'

export function EventDetailPage(): ReactElement {
  const { data: event, error } = useRouteEvent()

  if( !event ) {
    return error
      ? <Alert severity="error">{ error.message }</Alert>
      : <Loading label="Loading event" />
  }
  return (
    <Stack spacing={ 2 }>
      <EventDetail event={ event } />
      { /* Keyed so one event's booking never shows on another. */ }
      <BookingPanel key={ event.id } event={ event } />
    </Stack>
  )
}
