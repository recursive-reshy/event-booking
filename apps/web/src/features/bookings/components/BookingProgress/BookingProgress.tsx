import type { BookingStatus } from '@event-booking/shared'
import Alert from '@mui/material/Alert'
import type { ReactElement } from 'react'

export function BookingProgress( { status }: { status: BookingStatus } ): ReactElement {
  if( status === 'CONFIRMED' ) {
    return <Alert severity="success" role="status">Confirmed. Your tickets are booked.</Alert>
  }
  if( status === 'FAILED' ) {
    return <Alert severity="error">Sold out. No tickets were booked.</Alert>
  }
  return <Alert severity="info" role="status">Pending: confirming your booking…</Alert>
}
