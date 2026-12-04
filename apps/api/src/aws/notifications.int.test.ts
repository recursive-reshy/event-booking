// Packages
import { ListMetricsCommand } from '@aws-sdk/client-cloudwatch'
import { SubscribeCommand, UnsubscribeCommand } from '@aws-sdk/client-sns'
import { GetQueueAttributesCommand } from '@aws-sdk/client-sqs'
import {
  afterAll, beforeAll, describe, expect, it,
} from 'vitest'
// Local
import { config } from '#src/config.js'
import { createTestQueues, type TestQueues } from '#src/test-support/queues.js'
import { createBookingMetrics, createCloudWatchClient } from './metrics.js'
import { createConfirmationPublisher, createSnsClient } from './sns.js'
import { createBookingQueue, createSqsClient } from './sqs.js'

const aws = { region: config.AWS_REGION, endpoint: config.AWS_ENDPOINT_URL }
const sqs = createSqsClient( aws )
const sns = createSnsClient( aws )
const cloudWatch = createCloudWatchClient( aws )
const topicArn = config.SNS_CONFIRMATIONS_TOPIC_ARN

let queues: TestQueues
let subscriptionArn: string | undefined

// A queue subscribed to the topic stands in for the email subscribers.
beforeAll( async () => {
  queues = await createTestQueues( sqs )
  const { Attributes } = await sqs.send( new GetQueueAttributesCommand( {
    QueueUrl: queues.queueUrl, AttributeNames: [ 'QueueArn' ],
  } ) )
  const subscription = await sns.send( new SubscribeCommand( {
    TopicArn: topicArn, Protocol: 'sqs', Endpoint: Attributes?.QueueArn,
  } ) )
  subscriptionArn = subscription.SubscriptionArn
} )

afterAll( async () => {
  await sns.send( new UnsubscribeCommand( { SubscriptionArn: subscriptionArn } ) )
  await queues.remove()
} )

describe( 'confirmations and metrics on LocalStack', () => {
  it( 'delivers a published confirmation to a subscriber', async () => {
    await createConfirmationPublisher( { client: sns, topicArn } ).publish( {
      bookingId: 'b1', quantity: 1, eventTitle: 'Gig', venue: 'Hall', startsAt: new Date(),
    } )

    const queue = createBookingQueue( { client: sqs, queueUrl: queues.queueUrl } )
    const [ message ] = await queue.receive()

    expect( message?.body ).toContain( 'Your booking is confirmed.' )
  } )

  it( 'stores the metrics under the configured namespace', async () => {
    const namespace = config.METRICS_NAMESPACE

    await createBookingMetrics( { client: cloudWatch, namespace } )
      .record( { failureReason: 'SOLD_OUT', latencyMs: 10 } )

    const { Metrics = [] } = await cloudWatch.send(
      new ListMetricsCommand( { Namespace: namespace } ),
    )
    expect( Metrics.map( ( metric ) => metric.MetricName ) ).toEqual( expect.arrayContaining( [
      'BookingsProcessed', 'BookingsFailed', 'BookingLatencyMs',
    ] ) )
  } )
} )
