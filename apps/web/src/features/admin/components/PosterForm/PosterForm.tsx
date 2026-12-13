import { POSTER_CONTENT_TYPES } from '@event-booking/shared'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { FormEvent, ReactElement } from 'react'

type PosterFormProps = {
  onUpload: ( file: File ) => void
  error: string | null
  isPending: boolean
  isDone: boolean
}

export function PosterForm( { onUpload, error, isPending, isDone }: PosterFormProps ): ReactElement {
  const handleSubmit = ( event: FormEvent<HTMLFormElement> ): void => {
    event.preventDefault()
    const input = event.currentTarget.elements.namedItem( 'poster' ) as HTMLInputElement
    const file = input.files?.[ 0 ]
    if( file ) {
      onUpload( file )
    }
  }

  return (
    <Stack component="form" spacing={ 2 } onSubmit={ handleSubmit }>
      { error && <Alert severity="error">{ error }</Alert> }
      { isDone && <Alert severity="success" role="status">Poster uploaded</Alert> }
      <Typography component="label" htmlFor="poster">Poster image</Typography>
      <input
        id="poster"
        name="poster"
        type="file"
        accept={ POSTER_CONTENT_TYPES.join( ',' ) }
        required
      />
      <Button type="submit" variant="outlined" disabled={ isPending }>Upload poster</Button>
    </Stack>
  )
}
