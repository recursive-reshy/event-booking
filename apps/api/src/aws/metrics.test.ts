// Packages
import * as cloudwatch from '@aws-sdk/client-cloudwatch'
import {
  describe, expect, it, vi,
} from 'vitest'
// Local
import { createBookingMetrics, createCloudWatchClient } from './metrics.js'

const namespace = 'Group3/EventBooking'
const processed = { MetricName: 'BookingsProcessed', Unit: 'Count', Value: 1 }
const latency = { MetricName: 'BookingLatencyMs', Unit: 'Milliseconds', Value: 250 }
const failed = {
  MetricName: 'BookingsFailed',
  Unit: 'Count',
  Value: 1,
  Dimensions: [ { Name: 'Reason', Value: 'SOLD_OUT' } ],
}

describe( 'bookingMetrics.record', () => {
  it.each( [
    [ 'a confirmed', null, [ processed, latency ] ],
    [ 'a sold out', 'SOLD_OUT' as const, [ processed, latency, failed ] ],
  ] )( 'puts the data points for %s booking', async ( _name, failureReason, data ) => {
    const client = createCloudWatchClient( { region: 'ap-southeast-1' } )
    // send is overloaded (promise or callback), which the mock's types can't express.
    const send = vi.spyOn( client, 'send' ).mockResolvedValue( {} as never )

    await createBookingMetrics( { client, namespace } )
      .record( { failureReason, latencyMs: 250 } )

    const [ command ] = send.mock.calls[ 0 ] ?? []
    expect( command ).toBeInstanceOf( cloudwatch.PutMetricDataCommand )
    expect( command?.input ).toEqual( { Namespace: namespace, MetricData: data } )
  } )
} )
