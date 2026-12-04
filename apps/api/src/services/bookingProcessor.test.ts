// Packages
import {
  describe, expect, it, vi,
} from 'vitest'
// Local
import { bookingRecord, fakeBookingRepo } from '#src/test-support/bookings.js'
import { createBookingProcessor } from './bookingProcessor.js'

const { id } = bookingRecord

describe( 'bookingProcessor.process', () => {
  it.each( [ 'CONFIRMED', 'SOLD_OUT', 'ALREADY_PROCESSED' ] as const )(
    'returns the %s outcome of the confirm transaction',
    async ( outcome ) => {
      const bookingRepo = fakeBookingRepo()
      vi.mocked( bookingRepo.confirm ).mockResolvedValue( { outcome, booking: bookingRecord } )

      await expect( createBookingProcessor( { bookingRepo } ).process( id ) )
        .resolves.toEqual( { outcome, booking: bookingRecord } )

      expect( bookingRepo.confirm ).toHaveBeenCalledWith( id )
    },
  )

  it( 'throws for a booking that does not exist, so the message ends in the DLQ', async () => {
    const bookingRepo = fakeBookingRepo()
    vi.mocked( bookingRepo.confirm ).mockResolvedValue( null )

    await expect( createBookingProcessor( { bookingRepo } ).process( id ) )
      .rejects.toThrow( id )
  } )
} )
