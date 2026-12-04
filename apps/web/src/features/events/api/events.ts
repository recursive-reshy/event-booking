import { eventSchema, type Event as EventItem } from '@event-booking/shared'
import { z } from 'zod'
import { request } from '../../../lib/request'

export const listEvents = (): Promise<EventItem[]> =>
  request( '/api/events', z.array( eventSchema ) )

export const getEvent = ( id: string ): Promise<EventItem> =>
  request( `/api/events/${ encodeURIComponent( id ) }`, eventSchema )
