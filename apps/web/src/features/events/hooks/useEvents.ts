import type { Event as EventItem } from '@event-booking/shared'
import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import { queryKeys } from '../../../lib/queryKeys'
import { listEvents } from '../api/events'

export function useEvents(): UseQueryResult<EventItem[]> {
  return useQuery( { queryKey: queryKeys.events, queryFn: listEvents } )
}
