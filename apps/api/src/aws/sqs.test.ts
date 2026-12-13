// Packages
import * as sqs from '@aws-sdk/client-sqs'
import {
  describe, expect, it, vi,
} from 'vitest'
// Local
import { createBookingQueue, createSqsClient } from './sqs.js'

const queueUrl = 'https://sqs.ap-southeast-1.amazonaws.com/000000000000/Group3_Booking_Queue'

const setup = ( response: object = {} ) => {
  const client = createSqsClient( { region: 'ap-southeast-1' } )
  // send is overloaded (promise or callback), which the mock's types can't express.
  const send = vi.spyOn( client, 'send' ).mockResolvedValue( response as never )
  return { queue: createBookingQueue( { client, queueUrl } ), send }
}

describe( 'bookingQueue.send', () => {
  it( 'puts the booking id on the configured queue', async () => {
    const { queue, send } = setup()

    await queue.send( 'b1' )

    const [ command ] = send.mock.calls[ 0 ] ?? []
    expect( command ).toBeInstanceOf( sqs.SendMessageCommand )
    expect( command?.input ).toEqual( { QueueUrl: queueUrl, MessageBody: '{"bookingId":"b1"}' } )
  } )
} )

describe( 'bookingQueue.receive', () => {
  it( 'long-polls for up to 10 messages and can be aborted', async () => {
    const { queue, send } = setup( {
      Messages: [ { MessageId: 'm1', Body: 'hello', ReceiptHandle: 'r1' } ],
    } )
    const { signal } = new AbortController()

    const messages = await queue.receive( signal )

    expect( messages ).toEqual( [ { id: 'm1', body: 'hello', receiptHandle: 'r1' } ] )
    const [ command, options ] = send.mock.calls[ 0 ] ?? []
    expect( command ).toBeInstanceOf( sqs.ReceiveMessageCommand )
    expect( command?.input )
      .toEqual( { QueueUrl: queueUrl, WaitTimeSeconds: 20, MaxNumberOfMessages: 10 } )
    expect( options ).toEqual( { abortSignal: signal } )
  } )

  it( 'returns nothing when the queue is empty', async () => {
    await expect( setup().queue.receive() ).resolves.toEqual( [] )
  } )
} )

describe( 'bookingQueue.delete', () => {
  it( 'deletes by receipt handle', async () => {
    const { queue, send } = setup()

    await queue.delete( 'r1' )

    const [ command ] = send.mock.calls[ 0 ] ?? []
    expect( command ).toBeInstanceOf( sqs.DeleteMessageCommand )
    expect( command?.input ).toEqual( { QueueUrl: queueUrl, ReceiptHandle: 'r1' } )
  } )
} )
