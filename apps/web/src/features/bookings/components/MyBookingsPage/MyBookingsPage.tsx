import Alert from '@mui/material/Alert'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { ReactElement } from 'react'
import { Loading } from '../../../../lib/components/Loading'
import { useMyBookings } from '../../hooks/useMyBookings'
import { BookingList } from '../BookingList'

export function MyBookingsPage(): ReactElement {
  const { data: bookings, error } = useMyBookings()

  return (
    <Stack spacing={ 2 }>
      <Typography variant="h4" component="h1">My bookings</Typography>
      { error && <Alert severity="error">{ error.message }</Alert> }
      { bookings && <BookingList bookings={ bookings } /> }
      { !bookings && !error && <Loading label="Loading your bookings" /> }
    </Stack>
  )
}
