import type { Event as EventItem } from '@event-booking/shared'
import Typography from '@mui/material/Typography'
import type { ReactElement } from 'react'
import { formatDateTime, formatSeats } from '../../../../lib/formatters'
import { Poster } from '../Poster'

export function EventDetail( { event }: { event: EventItem } ): ReactElement {
  return (
    <>
      <Poster event={ event } height={ 320 } />
      <Typography variant="h4" component="h1">{ event.title }</Typography>
      <Typography>{ formatDateTime( event.startsAt ) } · { event.venue }</Typography>
      <Typography sx={ { whiteSpace: 'pre-line' } }>{ event.description }</Typography>
      <Typography color={ event.seatsLeft === 0 ? 'error' : 'text.secondary' }>
        { formatSeats( event.seatsLeft ) }
      </Typography>
    </>
  )
}
