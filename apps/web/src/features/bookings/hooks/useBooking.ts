import type { Booking } from '@event-booking/shared'
import { useQuery, useQueryClient, type UseQueryResult } from '@tanstack/react-query'
import { useEffect } from 'react'
import { queryKeys } from '../../../lib/queryKeys'
import { getBooking } from '../api/bookings'

const POLL_MS = 1000

// Follows a booking until the worker has decided it.
export function useBooking( id: string ): UseQueryResult<Booking> {
  const queryClient = useQueryClient()
  const result = useQuery( {
    queryKey: queryKeys.booking( id ),
    queryFn: () => getBooking( id ),
    refetchInterval: ( query ) => {
      const status = query.state.data?.status
      return status && status !== 'PENDING' ? false : POLL_MS
    },
  } )
  const status = result.data?.status

  useEffect( () => {
    if( status && status !== 'PENDING' ) {
      void queryClient.invalidateQueries( { queryKey: queryKeys.events } )
      void queryClient.invalidateQueries( { queryKey: queryKeys.myBookings } )
    }
  }, [ status, queryClient ] )

  return result
}
