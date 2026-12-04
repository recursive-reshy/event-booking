import type { User } from '@event-booking/shared'
import type { StubResponse } from './stubFetch'

export const alice: User = {
  id: '00000000-0000-4000-8000-00000000000a',
  email: 'alice@example.com',
  name: 'Alice',
  role: 'USER',
}

export const admin: User = { ...alice, email: 'admin@example.com', name: 'Admin', role: 'ADMIN' }

export const signedOut: StubResponse = {
  status: 401,
  body: { error: { code: 'UNAUTHENTICATED', message: 'Please sign in' } },
}
