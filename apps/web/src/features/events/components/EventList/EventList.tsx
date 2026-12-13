import type { Event as EventItem } from '@event-booking/shared'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import type { ReactElement } from 'react'
import { EventCard } from '../EventCard'

const columns = 'repeat( auto-fill, minmax( 260px, 1fr ) )'

export function EventList( { events }: { events: EventItem[] } ): ReactElement {
  if( events.length === 0 ) {
    return <Typography>No upcoming events</Typography>
  }
  return (
    <Box sx={ { display: 'grid', gap: 2, gridTemplateColumns: columns } }>
      { events.map( ( event ) => <EventCard key={ event.id } event={ event } /> ) }
    </Box>
  )
}
