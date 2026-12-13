import type { Event as EventItem } from '@event-booking/shared'
import Button from '@mui/material/Button'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemText from '@mui/material/ListItemText'
import Typography from '@mui/material/Typography'
import type { ReactElement } from 'react'
import { Link as RouterLink } from 'react-router'
import { formatDateTime, formatSeats } from '../../../../lib/formatters'

export function AdminEventTable( { events }: { events: EventItem[] } ): ReactElement {
  if( events.length === 0 ) {
    return <Typography>No upcoming events</Typography>
  }
  return (
    <List sx={ { bgcolor: 'background.paper' } }>
      { events.map( ( event ) => (
        <ListItem key={ event.id } divider sx={ { gap: 2 } }>
          <ListItemText
            primary={ event.title }
            secondary={
              `${ formatDateTime( event.startsAt ) } · ${ formatSeats( event.seatsLeft ) }`
            }
          />
          <Button
            component={ RouterLink }
            to={ `/admin/events/${ event.id }` }
            aria-label={ `Edit ${ event.title }` }
          >
            Edit
          </Button>
        </ListItem>
      ) ) }
    </List>
  )
}
