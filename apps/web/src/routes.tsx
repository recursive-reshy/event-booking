import type { RouteObject } from 'react-router'
import { AppShell } from './app/AppShell'
import { GuestOnly } from './app/GuestOnly'
import { NotFoundPage } from './app/NotFoundPage'
import { RegisterPage } from './app/RegisterPage'
import { RequireAdmin } from './app/RequireAdmin'
import { RequireUser } from './app/RequireUser'
import { SignInPage } from './app/SignInPage'
import { AdminEventsPage } from './features/admin/components/AdminEventsPage'
import { EditEventPage } from './features/admin/components/EditEventPage'
import { NewEventPage } from './features/admin/components/NewEventPage'
import { MyBookingsPage } from './features/bookings/components/MyBookingsPage'
import { EventDetailPage } from './features/events/components/EventDetailPage'
import { EventsPage } from './features/events/components/EventsPage'

export const routes: RouteObject[] = [
  {
    path: '/',
    Component: AppShell,
    children: [
      { index: true, Component: EventsPage },
      { path: 'events/:id', Component: EventDetailPage },
      {
        Component: GuestOnly,
        children: [
          { path: 'sign-in', Component: SignInPage },
          { path: 'register', Component: RegisterPage },
        ],
      },
      {
        Component: RequireUser,
        children: [
          { path: 'bookings', Component: MyBookingsPage },
          {
            Component: RequireAdmin,
            children: [
              { path: 'admin', Component: AdminEventsPage },
              { path: 'admin/events/new', Component: NewEventPage },
              { path: 'admin/events/:id', Component: EditEventPage },
            ],
          },
        ],
      },
      { path: '*', Component: NotFoundPage },
    ],
  },
]
