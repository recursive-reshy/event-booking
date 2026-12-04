// Packages
import type { Logger } from 'pino'
// Local
import type { BookingMetrics } from '#src/aws/metrics.js'
import type { ConfirmationPublisher } from '#src/aws/sns.js'
import type { ConfirmResult } from '#src/repositories/bookingRepository.js'

export type BookingAnnouncer = {
  // Never rejects.
  announce: ( result: ConfirmResult ) => Promise<void>
}

type Dependencies = {
  publisher: ConfirmationPublisher
  metrics: BookingMetrics
  logger: Logger
  now?: () => Date
}

export const createBookingAnnouncer = (
  { publisher, metrics, logger, now = () => new Date() }: Dependencies,
): BookingAnnouncer => ( {
  announce: async ( { outcome, booking } ) => {
    if( outcome === 'ALREADY_PROCESSED' ) {
      return
    }
    const latencyMs = now().getTime() - booking.createdAt.getTime()
    // The booking is already committed, and a retry would skip it: log, don't throw.
    const attempt = async ( what: string, send: () => Promise<void> ): Promise<void> => {
      try {
        await send()
      } catch( error ) {
        logger.error( { err: error, bookingId: booking.id }, `${ what } failed` )
      }
    }
    if( outcome === 'CONFIRMED' ) {
      await attempt( 'confirmation', () => publisher.publish( {
        bookingId: booking.id,
        quantity: booking.quantity,
        eventTitle: booking.event.title,
        venue: booking.event.venue,
        startsAt: booking.event.startsAt,
      } ) )
    }
    await attempt( 'metrics', () => metrics.record( {
      failureReason: booking.failureReason, latencyMs,
    } ) )
  },
} )
