import type { BookingAccepted } from '@event-booking/shared'
import { useMutation, useQueryClient, type UseMutationResult } from '@tanstack/react-query'
import { queryKeys } from '../../../lib/queryKeys'
import { createBooking } from '../api/bookings'

export function useBookTickets( eventId: string ):
  UseMutationResult<BookingAccepted, Error, number> {
  const queryClient = useQueryClient()
  return useMutation( {
    mutationFn: ( quantity: number ) => createBooking( { eventId, quantity } ),
    // A refusal usually means the seat count on screen is stale.
    onError: () => queryClient.invalidateQueries( { queryKey: queryKeys.events } ),
  } )
}
