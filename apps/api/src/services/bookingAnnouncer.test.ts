// Packages
import {
  describe, expect, it, vi,
} from 'vitest'
// Local
import { createLogger } from '#src/logger.js'
import { bookingRecord } from '#src/test-support/bookings.js'
import { createBookingAnnouncer } from './bookingAnnouncer.js'

const setup = () => {
  const logger = createLogger( 'silent' )
  const deps = {
    logger,
    publisher: { publish: vi.fn().mockResolvedValue( undefined ) },
    metrics: { record: vi.fn().mockResolvedValue( undefined ) },
    now: () => new Date( bookingRecord.createdAt.getTime() + 250 ),
  }
  const error = vi.spyOn( logger, 'error' )
  return { deps, error, announcer: createBookingAnnouncer( deps ) }
}

const confirmed = { outcome: 'CONFIRMED' as const, booking: bookingRecord }
const soldOut = {
  outcome: 'SOLD_OUT' as const,
  booking: { ...bookingRecord, status: 'FAILED' as const, failureReason: 'SOLD_OUT' as const },
}

describe( 'bookingAnnouncer.announce', () => {
  it( 'sends the confirmation and records the latency', async () => {
    const { deps, announcer } = setup()

    await announcer.announce( confirmed )

    expect( deps.publisher.publish ).toHaveBeenCalledWith( {
      bookingId: bookingRecord.id,
      quantity: 2,
      eventTitle: 'Gig',
      venue: 'Hall',
      startsAt: bookingRecord.event.startsAt,
    } )
    expect( deps.metrics.record ).toHaveBeenCalledWith( { failureReason: null, latencyMs: 250 } )
  } )

  it( 'records a sold out booking without sending anything', async () => {
    const { deps, announcer } = setup()

    await announcer.announce( soldOut )

    expect( deps.publisher.publish ).not.toHaveBeenCalled()
    expect( deps.metrics.record )
      .toHaveBeenCalledWith( { failureReason: 'SOLD_OUT', latencyMs: 250 } )
  } )

  it( 'does nothing for a booking processed earlier', async () => {
    const { deps, announcer } = setup()

    await announcer.announce( { outcome: 'ALREADY_PROCESSED', booking: bookingRecord } )

    expect( deps.publisher.publish ).not.toHaveBeenCalled()
    expect( deps.metrics.record ).not.toHaveBeenCalled()
  } )

  // The booking is already committed: a retry would skip it, so these must not throw.
  it( 'logs publish and metric failures instead of throwing', async () => {
    const { deps, error, announcer } = setup()
    deps.publisher.publish.mockRejectedValue( new Error( 'SNS down' ) )
    deps.metrics.record.mockRejectedValue( new Error( 'CloudWatch down' ) )

    await expect( announcer.announce( confirmed ) ).resolves.toBeUndefined()

    expect( deps.metrics.record ).toHaveBeenCalled()
    expect( error ).toHaveBeenCalledTimes( 2 )
  } )
} )
