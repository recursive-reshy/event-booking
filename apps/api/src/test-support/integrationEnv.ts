// LocalStack accepts any credentials; these are dummies, not AWS keys.
const LOCALSTACK_DEFAULTS = {
  NODE_ENV: 'test',
  LOG_LEVEL: 'silent',
  APP_GROUP: 'Group3',
  JWT_SECRET: 'integration-jwt-secret-at-least-32-characters',
  AWS_REGION: 'ap-southeast-1',
  AWS_ENDPOINT_URL: 'http://localhost:4566',
  AWS_ACCESS_KEY_ID: 'test',
  AWS_SECRET_ACCESS_KEY: 'test',
  S3_POSTERS_BUCKET: 'group3-event-posters',
  SQS_BOOKING_QUEUE_URL:
    'http://sqs.ap-southeast-1.localhost.localstack.cloud:4566/000000000000/Group3_Booking_Queue',
  SNS_CONFIRMATIONS_TOPIC_ARN:
    'arn:aws:sns:ap-southeast-1:000000000000:Group3_Booking_Confirmations',
  METRICS_NAMESPACE: 'Group3/EventBooking',
} as const

const TEST_DATABASE_URL = 'postgresql://booking:booking@localhost:5432/event_booking_test'

const LOCAL_HOSTS = [ 'localhost', '127.0.0.1' ]

export const assertLocalDatabase = ( url: string | undefined ): void => {
  const host = url ? new URL( url ).hostname : ''
  if( !LOCAL_HOSTS.includes( host ) ) {
    throw new Error( `Integration tests only run against a local database, got "${ host }"` )
  }
}

// Fills gaps, never overrides .env, except DATABASE_URL: always the local test database,
// so a run can't truncate the dev database or RDS.
export const applyIntegrationEnv = ( env: NodeJS.ProcessEnv ): void => {
  for( const [ key, value ] of Object.entries( LOCALSTACK_DEFAULTS ) ) {
    env[ key ] ??= value
  }
  env.DATABASE_URL = env.TEST_DATABASE_URL ?? TEST_DATABASE_URL
  assertLocalDatabase( env.DATABASE_URL )
}
