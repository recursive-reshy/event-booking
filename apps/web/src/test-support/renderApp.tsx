import type { QueryClient } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import { createMemoryRouter, type RouteObject } from 'react-router'
import { App } from '../App'
import { createQueryClient } from '../queryClient'
import { routes as appRoutes } from '../routes'

export type Rendered = {
  user: UserEvent
  queryClient: QueryClient
  router: ReturnType<typeof createMemoryRouter>
}

// The whole app at a path. Failures show at once instead of being retried.
export const renderApp = ( path = '/', routes: RouteObject[] = appRoutes ): Rendered => {
  const router = createMemoryRouter( routes, { initialEntries: [ path ] } )
  const queryClient = createQueryClient()
  queryClient.setDefaultOptions( { queries: { retry: false } } )
  render( <App router={ router } queryClient={ queryClient } /> )
  return { user: userEvent.setup(), queryClient, router }
}
