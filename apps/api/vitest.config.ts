import { defineConfig } from 'vitest/config'

// Unit tests mock repositories and aws/; these values only satisfy config.ts.
export default defineConfig( {
  resolve: {
    conditions: [ 'development' ],
  },
  test: {
    env: {
      NODE_ENV: 'test',
      LOG_LEVEL: 'silent',
      APP_GROUP: 'Group3',
      DATABASE_URL: 'postgresql://unit:unit@localhost:5432/unused',
      JWT_SECRET: 'unit-test-jwt-secret-at-least-32-characters',
      AWS_REGION: 'ap-southeast-1',
      S3_POSTERS_BUCKET: 'group3-event-posters',
      SQS_BOOKING_QUEUE_URL:
        'https://sqs.ap-southeast-1.amazonaws.com/000000000000/Group3_Booking_Queue',
      SNS_CONFIRMATIONS_TOPIC_ARN:
        'arn:aws:sns:ap-southeast-1:000000000000:Group3_Booking_Confirmations',
      METRICS_NAMESPACE: 'Group3/EventBooking',
    },
    include: [ 'src/**/*.test.ts' ],
    exclude: [ 'src/**/*.int.test.ts' ],
    restoreMocks: true,
  },
} )
