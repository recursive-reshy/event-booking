import type { User } from '@event-booking/shared'
import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import { queryKeys } from '../lib/queryKeys'
import { getMe } from './api/auth'

export function useMe(): UseQueryResult<User | null> {
  return useQuery( { queryKey: queryKeys.me, queryFn: getMe, staleTime: 60_000 } )
}
