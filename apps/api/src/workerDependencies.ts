// Packages
import type { Logger } from 'pino'
// Local
import { createBookingMetrics, createCloudWatchClient } from './aws/metrics.js'
import { createConfirmationPublisher, createSnsClient } from './aws/sns.js'
import { createBookingQueue, createSqsClient } from './aws/sqs.js'
import type { Config } from './config.js'
import { bookingRepository } from './repositories/bookingRepository.js'
import { createBookingAnnouncer } from './services/bookingAnnouncer.js'
import { createBookingProcessor } from './services/bookingProcessor.js'
import { createBookingWorker, type BookingWorker } from './workers/bookingWorker.js'

// The worker's counterpart of dependencies.ts.
export const createWorker = ( config: Config, logger: Logger ): BookingWorker => {
  const aws = { region: config.AWS_REGION, endpoint: config.AWS_ENDPOINT_URL }
  return createBookingWorker( {
    logger,
    queue: createBookingQueue( {
      client: createSqsClient( aws ), queueUrl: config.SQS_BOOKING_QUEUE_URL,
    } ),
    processor: createBookingProcessor( { bookingRepo: bookingRepository } ),
    announcer: createBookingAnnouncer( {
      logger,
      publisher: createConfirmationPublisher( {
        client: createSnsClient( aws ), topicArn: config.SNS_CONFIRMATIONS_TOPIC_ARN,
      } ),
      metrics: createBookingMetrics( {
        client: createCloudWatchClient( aws ), namespace: config.METRICS_NAMESPACE,
      } ),
    } ),
  } )
}
