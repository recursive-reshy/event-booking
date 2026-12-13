import type { Event as EventItem } from '@event-booking/shared'
import Alert from '@mui/material/Alert'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { ReactElement } from 'react'
import { Loading } from '../../../../lib/components/Loading'
import { Poster } from '../../../events/components/Poster'
import { useRouteEvent } from '../../../events/hooks/useRouteEvent'
import { useUpdateEvent, useUploadPoster } from '../../hooks/useSaveEvent'
import { EventForm } from '../EventForm'
import { PosterForm } from '../PosterForm'

function EventEditor( { event }: { event: EventItem } ): ReactElement {
  const save = useUpdateEvent( event.id )
  const poster = useUploadPoster( event.id )

  return (
    <Stack spacing={ 2 } sx={ { maxWidth: 600 } }>
      <Typography variant="h4" component="h1">Edit { event.title }</Typography>
      { save.isSuccess && <Alert severity="success" role="status">Saved</Alert> }
      <EventForm
        event={ event }
        submitLabel="Save changes"
        onSubmit={ ( values ) => { save.mutate( values ) } }
        error={ save.error?.message ?? null }
        isPending={ save.isPending }
      />
      <Poster event={ event } height={ 240 } />
      <PosterForm
        onUpload={ ( file ) => { poster.mutate( file ) } }
        error={ poster.error?.message ?? null }
        isPending={ poster.isPending }
        isDone={ poster.isSuccess }
      />
    </Stack>
  )
}

export function EditEventPage(): ReactElement {
  const { data: event, error } = useRouteEvent()

  if( !event ) {
    return error
      ? <Alert severity="error">{ error.message }</Alert>
      : <Loading label="Loading event" />
  }
  // Keyed so the form's starting values belong to the event shown.
  return <EventEditor key={ event.id } event={ event } />
}
