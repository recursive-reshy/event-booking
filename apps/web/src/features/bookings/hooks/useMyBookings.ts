import type { Booking } from '@event-booking/shared'
import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import { queryKeys } from '../../../lib/queryKeys'
import { listMyBookings } from '../api/bookings'

export function useMyBookings(): UseQueryResult<Booking[]> {
  return useQuery( {
    queryKey: queryKeys.myBookings,
    queryFn: listMyBookings,
    // Keep looking while the worker still has some to decide.
    refetchInterval: ( query ) =>
      query.state.data?.some( ( booking ) => booking.status === 'PENDING' ) ? 1000 : false,
  } )
}
