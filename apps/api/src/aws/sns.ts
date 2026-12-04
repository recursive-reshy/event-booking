// Packages
import { PublishCommand, SNSClient } from '@aws-sdk/client-sns'

export type Confirmation = {
  bookingId: string
  quantity: number
  eventTitle: string
  venue: string
  startsAt: Date
}

export type ConfirmationPublisher = {
  publish: ( confirmation: Confirmation ) => Promise<void>
}

export const createSnsClient = (
  { region, endpoint }: { region: string, endpoint?: string | undefined },
): SNSClient => new SNSClient( { region, ...( endpoint ? { endpoint } : {} ) } )

// Every subscriber to the topic receives this, so it carries no personal details.
const messageFor = ( confirmation: Confirmation ): string => [
  'Your booking is confirmed.',
  `Event: ${ confirmation.eventTitle }`,
  `Venue: ${ confirmation.venue }`,
  `Starts: ${ confirmation.startsAt.toISOString() }`,
  `Tickets: ${ confirmation.quantity }`,
  `Reference: ${ confirmation.bookingId }`,
].join( '\n' )

export const createConfirmationPublisher = (
  { client, topicArn }: { client: SNSClient, topicArn: string },
): ConfirmationPublisher => ( {
  publish: async ( confirmation ) => {
    await client.send( new PublishCommand( {
      TopicArn: topicArn,
      // Fixed: SNS subjects must be short ASCII, which event titles may not be.
      Subject: 'Booking confirmed',
      Message: messageFor( confirmation ),
    } ) )
  },
} )
