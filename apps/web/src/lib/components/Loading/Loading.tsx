import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import type { ReactElement } from 'react'

export function Loading( { label }: { label: string } ): ReactElement {
  return (
    <Box role="status" aria-label={ label } sx={ { display: 'flex', justifyContent: 'center' } }>
      <CircularProgress aria-hidden />
    </Box>
  )
}
