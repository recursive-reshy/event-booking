// Local
import type { BookingRepository, ConfirmResult } from '#src/repositories/bookingRepository.js'

export type BookingProcessor = {
  // Safe to repeat: a booking that is no longer PENDING comes back ALREADY_PROCESSED.
  process: ( bookingId: string ) => Promise<ConfirmResult>
}

export const createBookingProcessor = (
  { bookingRepo }: { bookingRepo: BookingRepository },
): BookingProcessor => ( {
  process: async ( bookingId ) => {
    const result = await bookingRepo.confirm( bookingId )
    // Every queued id was saved first, so this is a fault: let it be retried, then parked.
    if( !result ) {
      throw new Error( `No booking ${ bookingId }` )
    }
    return result
  },
} )
