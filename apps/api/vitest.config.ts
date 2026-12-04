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
      APP_GROUP: 'GroupX',
      DATABASE_URL: 'postgresql://unit:unit@localhost:5432/unused',
      JWT_SECRET: 'unit-test-jwt-secret-at-least-32-characters',
      AWS_REGION: 'us-east-1',
      S3_POSTERS_BUCKET: 'groupx-posters',
      SQS_BOOKING_QUEUE_URL: 'https://sqs.us-east-1.amazonaws.com/000000000000/GroupX_Booking_Queue',
      SNS_NOTIFICATIONS_TOPIC_ARN: 'arn:aws:sns:us-east-1:000000000000:GroupX_Notifications',
      METRICS_NAMESPACE: 'GroupX/EventBooking',
    },
    include: [ 'src/**/*.test.ts' ],
    exclude: [ 'src/**/*.int.test.ts' ],
    restoreMocks: true,
  },
} )
