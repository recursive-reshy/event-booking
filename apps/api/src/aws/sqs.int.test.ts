// Packages
import {
  afterAll, beforeAll, describe, expect, it,
} from 'vitest'
// Local
import { config } from '#src/config.js'
import { createTestQueues, type TestQueues } from '#src/test-support/queues.js'
import { createBookingQueue, createSqsClient } from './sqs.js'

const client = createSqsClient( {
  region: config.AWS_REGION, endpoint: config.AWS_ENDPOINT_URL,
} )
let queues: TestQueues

beforeAll( async () => {
  queues = await createTestQueues( client )
} )

afterAll( async () => {
  await queues.remove()
} )

describe( 'bookingQueue on LocalStack', () => {
  it( 'sends, receives and deletes a message', async () => {
    const queue = createBookingQueue( { client, queueUrl: queues.queueUrl } )

    await queue.send( 'b1' )
    const [ message ] = await queue.receive()

    expect( message?.body ).toBe( '{"bookingId":"b1"}' )
    await queue.delete( message?.receiptHandle ?? '' )
  } )
} )
