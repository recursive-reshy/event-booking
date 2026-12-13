import type { Event as EventItem } from '@event-booking/shared'
import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import { useParams } from 'react-router'
import { queryKeys } from '../../../lib/queryKeys'
import { getEvent } from '../api/events'

// The event named by the :id in the address.
export function useRouteEvent(): UseQueryResult<EventItem> {
  const { id = '' } = useParams()
  return useQuery( { queryKey: queryKeys.event( id ), queryFn: () => getEvent( id ) } )
}
