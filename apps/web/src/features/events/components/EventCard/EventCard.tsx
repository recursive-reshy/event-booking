import type { Event as EventItem } from '@event-booking/shared'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import type { ReactElement } from 'react'
import { Link as RouterLink } from 'react-router'
import { formatDateTime, formatSeats } from '../../../../lib/formatters'
import { Poster } from '../Poster'

export function EventCard( { event }: { event: EventItem } ): ReactElement {
  return (
    <Card component="article">
      <Poster event={ event } height={ 160 } />
      <CardContent>
        <Typography variant="h6" component="h2">
          <Link component={ RouterLink } to={ `/events/${ event.id }` }>{ event.title }</Link>
        </Typography>
        <Typography>{ formatDateTime( event.startsAt ) }</Typography>
        <Typography color="text.secondary">{ event.venue }</Typography>
        <Typography color={ event.seatsLeft === 0 ? 'error' : 'text.primary' }>
          { formatSeats( event.seatsLeft ) }
        </Typography>
      </CardContent>
    </Card>
  )
}
