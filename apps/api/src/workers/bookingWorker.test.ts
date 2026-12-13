// Packages
import {
  describe, expect, it, vi,
} from 'vitest'
// Local
import type { QueueMessage } from '#src/aws/sqs.js'
import { createLogger } from '#src/logger.js'
import { bookingRecord, fakeQueue } from '#src/test-support/bookings.js'
import { createBookingWorker } from './bookingWorker.js'

const { id } = bookingRecord
const result = { outcome: 'CONFIRMED' as const, booking: bookingRecord }

const message = ( name: string, body = JSON.stringify( { bookingId: id } ) ): QueueMessage =>
  ( { id: name, body, receiptHandle: `receipt-${ name }` } )

// Like a long poll on an empty queue: it only ends when aborted.
const idle = ( signal?: AbortSignal ): Promise<QueueMessage[]> =>
  new Promise( ( _resolve, reject ) => {
    signal?.addEventListener( 'abort', () => { reject( new Error( 'aborted' ) ) } )
  } )

const setup = ( ...batches: QueueMessage[][] ) => {
  const queue = fakeQueue()
  const receive = vi.mocked( queue.receive ).mockImplementation( idle )
  for( const batch of batches ) {
    receive.mockResolvedValueOnce( batch )
  }
  const deps = {
    queue,
    processor: { process: vi.fn().mockResolvedValue( result ) },
    announcer: { announce: vi.fn().mockResolvedValue( undefined ) },
    logger: createLogger( 'silent' ),
    retryDelayMs: 1,
  }
  return { deps, worker: createBookingWorker( deps ) }
}

// Resolves once the worker has asked for the batch after the ones given.
const polled = async ( receive: unknown, times: number ): Promise<void> => {
  await vi.waitFor( () => { expect( receive ).toHaveBeenCalledTimes( times ) } )
}

describe( 'bookingWorker', () => {
  it( 'processes, announces, then deletes every message in a batch', async () => {
    const { deps, worker } = setup( [ message( 'a' ), message( 'b' ) ] )

    const running = worker.run()
    await polled( deps.queue.receive, 2 )
    await worker.stop()
    await running

    expect( deps.processor.process ).toHaveBeenCalledWith( id )
    expect( deps.announcer.announce ).toHaveBeenCalledWith( result )
    expect( deps.announcer.announce )
      .toHaveBeenCalledBefore( vi.mocked( deps.queue.delete ) )
    expect( vi.mocked( deps.queue.delete ).mock.calls )
      .toEqual( [ [ 'receipt-a' ], [ 'receipt-b' ] ] )
  } )

  it.each( [ 'not json', '{}', '{"bookingId":"nope"}' ] )(
    'leaves the message %s on the queue and carries on',
    async ( body ) => {
      const { deps, worker } = setup( [ message( 'bad', body ), message( 'good' ) ] )

      void worker.run()
      await polled( deps.queue.receive, 2 )
      await worker.stop()

      expect( deps.processor.process ).toHaveBeenCalledTimes( 1 )
      expect( vi.mocked( deps.queue.delete ).mock.calls ).toEqual( [ [ 'receipt-good' ] ] )
    },
  )

  it( 'leaves a message whose processing fails', async () => {
    const { deps, worker } = setup( [ message( 'a' ) ] )
    deps.processor.process.mockRejectedValue( new Error( 'database down' ) )

    void worker.run()
    await polled( deps.queue.receive, 2 )
    await worker.stop()

    expect( deps.queue.delete ).not.toHaveBeenCalled()
  } )

  it( 'keeps polling after a failed receive', async () => {
    const { deps, worker } = setup()
    vi.mocked( deps.queue.receive ).mockRejectedValueOnce( new Error( 'SQS down' ) )

    void worker.run()
    await polled( deps.queue.receive, 2 )
    await worker.stop()
  } )

  it( 'finishes the batch in hand before stopping, and polls no more', async () => {
    const { deps, worker } = setup( [ message( 'a' ) ] )
    let finish = (): void => {}
    deps.processor.process.mockReturnValue(
      new Promise( ( resolve ) => { finish = () => { resolve( result ) } } ),
    )

    void worker.run()
    await vi.waitFor( () => { expect( deps.processor.process ).toHaveBeenCalled() } )
    const stopped = worker.stop()
    finish()
    await stopped

    expect( deps.queue.delete ).toHaveBeenCalledWith( 'receipt-a' )
    expect( deps.queue.receive ).toHaveBeenCalledTimes( 1 )
  } )
} )
