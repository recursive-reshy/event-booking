// Packages
import { CloudWatchClient, PutMetricDataCommand } from '@aws-sdk/client-cloudwatch'

export type ProcessedBooking = {
  // null when the booking was confirmed
  failureReason: string | null
  latencyMs: number
}

export type BookingMetrics = {
  record: ( booking: ProcessedBooking ) => Promise<void>
}

export const createCloudWatchClient = (
  { region, endpoint }: { region: string, endpoint?: string | undefined },
): CloudWatchClient => new CloudWatchClient( { region, ...( endpoint ? { endpoint } : {} ) } )

export const createBookingMetrics = (
  { client, namespace }: { client: CloudWatchClient, namespace: string },
): BookingMetrics => ( {
  record: async ( { failureReason, latencyMs } ) => {
    await client.send( new PutMetricDataCommand( {
      Namespace: namespace,
      MetricData: [
        { MetricName: 'BookingsProcessed', Unit: 'Count', Value: 1 },
        { MetricName: 'BookingLatencyMs', Unit: 'Milliseconds', Value: latencyMs },
        ...( failureReason ? [ {
          MetricName: 'BookingsFailed',
          Unit: 'Count' as const,
          Value: 1,
          Dimensions: [ { Name: 'Reason', Value: failureReason } ],
        } ] : [] ),
      ],
    } ) )
  },
} )
