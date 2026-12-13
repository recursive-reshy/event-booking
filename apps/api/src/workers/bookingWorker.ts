// Node
import { setTimeout as delay } from 'node:timers/promises'
// Packages
import type { Logger } from 'pino'
import { z } from 'zod'
// Local
import type { BookingQueue, QueueMessage } from '#src/aws/sqs.js'
import type { BookingAnnouncer } from '#src/services/bookingAnnouncer.js'
import type { BookingProcessor } from '#src/services/bookingProcessor.js'

const messageSchema = z.object( { bookingId: z.uuid() } )

export type BookingWorker = {
  // Resolves only after stop().
  run: () => Promise<void>
  // Interrupts the long poll and waits for the batch in hand.
  stop: () => Promise<void>
}

type Dependencies = {
  queue: BookingQueue
  processor: BookingProcessor
  announcer: BookingAnnouncer
  logger: Logger
  retryDelayMs?: number
}

export const createBookingWorker = (
  { queue, processor, announcer, logger, retryDelayMs = 5000 }: Dependencies,
): BookingWorker => {
  let stopping = false
  let poll = new AbortController()
  let running = Promise.resolve()

  const handle = async ( { id, body, receiptHandle }: QueueMessage ): Promise<void> => {
    try {
      const { bookingId } = messageSchema.parse( JSON.parse( body ) )
      const result = await processor.process( bookingId )
      logger.info( { bookingId, outcome: result.outcome }, 'booking processed' )
      await announcer.announce( result )
      await queue.delete( receiptHandle )
    } catch( error ) {
      // Left on the queue: SQS redelivers it, and after 3 receives moves it to the DLQ.
      logger.error( { err: error, messageId: id }, 'message not handled' )
    }
  }

  const loop = async (): Promise<void> => {
    while( !stopping ) {
      // One per poll, so listeners don't pile up on a long-lived signal.
      poll = new AbortController()
      try {
        const messages = await queue.receive( poll.signal )
        await Promise.all( messages.map( handle ) )
      } catch( error ) {
        if( !poll.signal.aborted ) {
          logger.error( { err: error }, 'receive failed' )
          // Rejects only if stop() cuts the wait short.
          await delay( retryDelayMs, undefined, { signal: poll.signal } ).catch( () => {} )
        }
      }
    }
  }

  return {
    run: () => running = loop(),
    stop: () => {
      stopping = true
      poll.abort()
      return running
    },
  }
}
