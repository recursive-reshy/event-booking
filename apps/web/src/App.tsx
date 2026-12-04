import CssBaseline from '@mui/material/CssBaseline'
import { ThemeProvider } from '@mui/material/styles'
import { QueryClientProvider, type QueryClient } from '@tanstack/react-query'
import type { ReactElement } from 'react'
import type { RouterProviderProps } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { theme } from './theme'

type AppProps = {
  router: RouterProviderProps[ 'router' ]
  queryClient: QueryClient
}

export function App( { router, queryClient }: AppProps ): ReactElement {
  return (
    <ThemeProvider theme={ theme }>
      <CssBaseline />
      <QueryClientProvider client={ queryClient }>
        <RouterProvider router={ router } />
      </QueryClientProvider>
    </ThemeProvider>
  )
}
