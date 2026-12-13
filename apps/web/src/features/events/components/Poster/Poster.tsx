import type { Event as EventItem } from '@event-booking/shared'
import Box from '@mui/material/Box'
import type { ReactElement } from 'react'

type PosterProps = { event: EventItem, height: number }

// Nothing at all when there is no poster.
export function Poster( { event, height }: PosterProps ): ReactElement | null {
  if( !event.posterUrl ) {
    return null
  }
  return (
    <Box
      component="img"
      src={ event.posterUrl }
      alt={ `Poster for ${ event.title }` }
      sx={ { width: '100%', height, objectFit: 'cover', display: 'block' } }
    />
  )
}
