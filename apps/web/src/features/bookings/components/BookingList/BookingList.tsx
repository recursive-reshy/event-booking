import type { Booking, BookingStatus } from '@event-booking/shared'
import Chip, { type ChipProps } from '@mui/material/Chip'
import Link from '@mui/material/Link'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemText from '@mui/material/ListItemText'
import Typography from '@mui/material/Typography'
import type { ReactElement } from 'react'
import { Link as RouterLink } from 'react-router'
import { formatDateTime } from '../../../../lib/formatters'

const STATUSES: Record<BookingStatus, { label: string, color: ChipProps[ 'color' ] }> = {
  PENDING: { label: 'Pending', color: 'info' },
  CONFIRMED: { label: 'Confirmed', color: 'success' },
  FAILED: { label: 'Sold out', color: 'error' },
}

const summary = ( { quantity, event }: Booking ): string =>
  `${ quantity } ${ quantity === 1 ? 'ticket' : 'tickets' } · ` +
  `${ formatDateTime( event.startsAt ) } · ${ event.venue }`

export function BookingList( { bookings }: { bookings: Booking[] } ): ReactElement {
  if( bookings.length === 0 ) {
    return <Typography>You have no bookings yet</Typography>
  }
  return (
    <List sx={ { bgcolor: 'background.paper' } }>
      { bookings.map( ( booking ) => (
        <ListItem key={ booking.id } divider sx={ { gap: 2 } }>
          <ListItemText
            primary={
              <Link component={ RouterLink } to={ `/events/${ booking.event.id }` }>
                { booking.event.title }
              </Link>
            }
            secondary={ summary( booking ) }
          />
          <Chip { ...STATUSES[ booking.status ] } />
        </ListItem>
      ) ) }
    </List>
  )
}
