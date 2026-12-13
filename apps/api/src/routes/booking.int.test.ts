// Packages
import type { Booking, BookingAccepted } from '@event-booking/shared'
import request from 'supertest'
import {
  afterEach, beforeEach, describe, expect, it, vi,
} from 'vitest'
// Local
import { createApp } from '#src/app.js'
import { createBookingQueue, createSqsClient, type BookingQueue } from '#src/aws/sqs.js'
import { config } from '#src/config.js'
import { createDependencies } from '#src/dependencies.js'
import { createLogger } from '#src/logger.js'
import { eventRepository } from '#src/repositories/eventRepository.js'
import { prisma } from '#src/repositories/prismaClient.js'
import { userRepository } from '#src/repositories/userRepository.js'
import {
  createTestQueues, queueAttributes, queueDepth, type TestQueues,
} from '#src/test-support/queues.js'
import { createWorker } from '#src/workerDependencies.js'
import type { BookingWorker } from '#src/workers/bookingWorker.js'

const logger = createLogger( 'silent' )
const sqs = createSqsClient( { region: config.AWS_REGION, endpoint: config.AWS_ENDPOINT_URL } )
const wait = { timeout: 30_000, interval: 200 }

let queues: TestQueues
let queue: BookingQueue
let workers: BookingWorker[]
let app: ReturnType<typeof createApp>
let cookie: string
let eventId: string

beforeEach( async () => {
  queues = await createTestQueues( sqs )
  queue = createBookingQueue( { client: sqs, queueUrl: queues.queueUrl } )
  workers = []
  const deps = createDependencies( { ...config, SQS_BOOKING_QUEUE_URL: queues.queueUrl }, logger )
  app = createApp( deps )
  const user = await userRepository.create( {
    email: 'ann@example.com', name: 'Ann', passwordHash: 'x',
  } )
  cookie = `token=${ await deps.tokenService.sign( { userId: user?.id ?? '', role: 'USER' } ) }`
  const event = await eventRepository.create( {
    title: 'Gig',
    description: 'A gig',
    venue: 'Hall',
    startsAt: new Date( Date.now() + 86_400_000 ),
    capacity: 10,
  } )
  eventId = event.id
} )

afterEach( async () => {
  await Promise.all( workers.map( ( worker ) => worker.stop() ) )
  await queues.remove()
} )

const startWorker = (): void => {
  const worker = createWorker( { ...config, SQS_BOOKING_QUEUE_URL: queues.queueUrl }, logger )
  workers.push( worker )
  void worker.run()
}

const post = ( quantity: number ): request.Test =>
  request( app ).post( '/api/bookings' ).set( 'Cookie', cookie ).send( { eventId, quantity } )

const book = async ( quantity: number ): Promise<string> => {
  const response = await post( quantity )
  expect( response.status ).toBe( 202 )
  return ( response.body as BookingAccepted ).id
}

const read = async ( id: string ): Promise<Booking> =>
  ( await request( app ).get( `/api/bookings/${ id }` ).set( 'Cookie', cookie ) ).body as Booking

const seatsLeft = async (): Promise<number | undefined> =>
  ( await eventRepository.findById( eventId ) )?.seatsLeft

const drained = (): Promise<void> => vi.waitFor( async () => {
  await expect( queueDepth( sqs, queues.queueUrl ) ).resolves.toBe( 0 )
}, wait )

const countByStatus = ( status: 'PENDING' | 'CONFIRMED' | 'FAILED' ): Promise<number> =>
  prisma.booking.count( { where: { status } } )

describe( 'booking through SQS', () => {
  it( 'goes from pending to confirmed, then refuses more than is left', async () => {
    const id = await book( 4 )
    await expect( read( id ) ).resolves.toMatchObject( { status: 'PENDING' } )

    startWorker()

    await vi.waitFor( async () => {
      await expect( read( id ) ).resolves.toMatchObject( { status: 'CONFIRMED' } )
    }, wait )
    await drained()
    await expect( seatsLeft() ).resolves.toBe( 6 )
    await book( 4 )
    await book( 2 )
    await vi.waitFor( async () => { await expect( seatsLeft() ).resolves.toBe( 0 ) }, wait )
    expect( ( await post( 1 ) ).status ).toBe( 409 )
  } )

  it( 'never overbooks when 20 requests race for 10 seats on two workers', async () => {
    // Queued before any worker runs, so the API accepts all 20.
    await Promise.all( Array.from( { length: 20 }, () => book( 1 ) ) )

    startWorker()
    startWorker()

    await vi.waitFor( async () => {
      await expect( countByStatus( 'PENDING' ) ).resolves.toBe( 0 )
    }, wait )
    await expect( countByStatus( 'CONFIRMED' ) ).resolves.toBe( 10 )
    await expect( prisma.booking.count( { where: { failureReason: 'SOLD_OUT' } } ) )
      .resolves.toBe( 10 )
    await expect( seatsLeft() ).resolves.toBe( 0 )
  } )

  it( 'books once when the same message arrives twice', async () => {
    const id = await book( 2 )
    await queue.send( id )

    startWorker()
    await drained()

    await expect( read( id ) ).resolves.toMatchObject( { status: 'CONFIRMED' } )
    await expect( seatsLeft() ).resolves.toBe( 8 )
  } )

  it( 'moves a message it cannot process to the DLQ after 3 receives', async () => {
    const unknown = '00000000-0000-4000-8000-000000000000'
    await queue.send( unknown )

    startWorker()

    const dlq = createBookingQueue( { client: sqs, queueUrl: queues.dlqUrl } )
    const [ dead ] = await dlq.receive()
    expect( dead?.body ).toBe( JSON.stringify( { bookingId: unknown } ) )
  } )

  it( 'has the booking queue set to redrive after 3 receives', async () => {
    const attributes = await queueAttributes( sqs, config.SQS_BOOKING_QUEUE_URL )

    const policy = JSON.parse( attributes.RedrivePolicy ?? '{}' ) as {
      maxReceiveCount: number | string
      deadLetterTargetArn: string
    }
    expect( Number( policy.maxReceiveCount ) ).toBe( 3 )
    expect( policy.deadLetterTargetArn ).toContain( `${ config.APP_GROUP }_Booking_DLQ` )
  } )
} )
