import Alert from '@mui/material/Alert'
import Link from '@mui/material/Link'
import Stack from '@mui/material/Stack'
import type { ReactElement } from 'react'
import { Link as RouterLink } from 'react-router'
import { useBooking } from '../../hooks/useBooking'
import { BookingProgress } from '../BookingProgress'

export function BookingTracker( { bookingId }: { bookingId: string } ): ReactElement {
  const { data: booking, isError } = useBooking( bookingId )

  return (
    <Stack spacing={ 1 }>
      { !booking && isError
        ? <Alert severity="warning">Could not check your booking. Still trying…</Alert>
        : <BookingProgress status={ booking?.status ?? 'PENDING' } /> }
      <Link component={ RouterLink } to="/bookings">See my bookings</Link>
    </Stack>
  )
}
