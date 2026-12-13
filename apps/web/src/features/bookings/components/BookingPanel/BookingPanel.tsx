import type { Event as EventItem } from '@event-booking/shared'
import Button from '@mui/material/Button'
import type { ReactElement } from 'react'
import { Link as RouterLink } from 'react-router'
import { useMe } from '../../../../app/useMe'
import { useBookTickets } from '../../hooks/useBookTickets'
import { BookingForm } from '../BookingForm'
import { BookingTracker } from '../BookingTracker'

export function BookingPanel( { event }: { event: EventItem } ): ReactElement | null {
  const { data: user, isPending: isCheckingUser } = useMe()
  const { data: accepted, error, isPending, mutate } = useBookTickets( event.id )

  if( accepted ) {
    return <BookingTracker bookingId={ accepted.id } />
  }
  // The event above already says "Sold out"; there is nothing to offer here.
  if( event.seatsLeft === 0 || isCheckingUser ) {
    return null
  }
  if( !user ) {
    return (
      <Button
        component={ RouterLink }
        to="/sign-in"
        state={ { from: `/events/${ event.id }` } }
        variant="contained"
        sx={ { alignSelf: 'flex-start' } }
      >
        Sign in to book
      </Button>
    )
  }
  return (
    <BookingForm
      seatsLeft={ event.seatsLeft }
      onBook={ ( quantity ) => { mutate( quantity ) } }
      error={ error?.message ?? null }
      isPending={ isPending }
    />
  )
}
