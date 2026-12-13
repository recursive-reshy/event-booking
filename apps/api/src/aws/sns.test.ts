// Packages
import * as sns from '@aws-sdk/client-sns'
import {
  describe, expect, it, vi,
} from 'vitest'
// Local
import { createConfirmationPublisher, createSnsClient } from './sns.js'

const topicArn = 'arn:aws:sns:ap-southeast-1:000000000000:Group3_Booking_Confirmations'

describe( 'confirmationPublisher.publish', () => {
  it( 'publishes a plain text confirmation to the configured topic', async () => {
    const client = createSnsClient( { region: 'ap-southeast-1' } )
    // send is overloaded (promise or callback), which the mock's types can't express.
    const send = vi.spyOn( client, 'send' ).mockResolvedValue( {} as never )

    await createConfirmationPublisher( { client, topicArn } ).publish( {
      bookingId: 'b1',
      quantity: 2,
      eventTitle: 'Gig',
      venue: 'Hall',
      startsAt: new Date( '2030-01-02T19:00:00Z' ),
    } )

    const [ command ] = send.mock.calls[ 0 ] ?? []
    expect( command ).toBeInstanceOf( sns.PublishCommand )
    expect( command?.input ).toEqual( {
      TopicArn: topicArn,
      Subject: 'Booking confirmed',
      Message: [
        'Your booking is confirmed.',
        'Event: Gig',
        'Venue: Hall',
        'Starts: 2030-01-02T19:00:00.000Z',
        'Tickets: 2',
        'Reference: b1',
      ].join( '\n' ),
    } )
  } )
} )
