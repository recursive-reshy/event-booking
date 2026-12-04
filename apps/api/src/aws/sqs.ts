// Packages
import {
  DeleteMessageCommand, ReceiveMessageCommand, SendMessageCommand, SQSClient,
} from '@aws-sdk/client-sqs'

// SQS's maximums: fewer, fuller polls.
const WAIT_SECONDS = 20
const BATCH_SIZE = 10

export type QueueMessage = {
  id: string
  body: string
  receiptHandle: string
}

export type BookingQueue = {
  send: ( bookingId: string ) => Promise<void>
  receive: ( signal?: AbortSignal ) => Promise<QueueMessage[]>
  delete: ( receiptHandle: string ) => Promise<void>
}

// Credentials come from the default chain: the instance role in AWS, dummies from .env locally.
export const createSqsClient = (
  { region, endpoint }: { region: string, endpoint?: string | undefined },
): SQSClient => new SQSClient( { region, ...( endpoint ? { endpoint } : {} ) } )

export const createBookingQueue = (
  { client, queueUrl }: { client: SQSClient, queueUrl: string },
): BookingQueue => ( {
  send: async ( bookingId ) => {
    await client.send( new SendMessageCommand( {
      QueueUrl: queueUrl, MessageBody: JSON.stringify( { bookingId } ),
    } ) )
  },
  receive: async ( signal ) => {
    const { Messages = [] } = await client.send(
      new ReceiveMessageCommand( {
        QueueUrl: queueUrl, WaitTimeSeconds: WAIT_SECONDS, MaxNumberOfMessages: BATCH_SIZE,
      } ),
      signal ? { abortSignal: signal } : {},
    )
    return Messages.map( ( message ) => ( {
      id: message.MessageId ?? '',
      body: message.Body ?? '',
      receiptHandle: message.ReceiptHandle ?? '',
    } ) )
  },
  delete: async ( receiptHandle ) => {
    await client.send( new DeleteMessageCommand( {
      QueueUrl: queueUrl, ReceiptHandle: receiptHandle,
    } ) )
  },
} )
