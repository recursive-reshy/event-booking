// Packages
import { z } from 'zod'
// Local
import { createSsmClient, readParameters } from './aws/ssm.js'

const envSchema = z.object( {
  NODE_ENV: z.enum( [ 'development', 'test', 'production' ] ).default( 'development' ),
  PORT: z.coerce.number().int().positive().default( 3000 ),
  LOG_LEVEL: z.enum( [ 'fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent' ] )
    .default( 'info' ),
  APP_GROUP: z.string().regex( /^Group\d+$/ ),
  DATABASE_URL: z.url(),
  JWT_SECRET: z.string().min( 32 ),
  // Only true behind HTTPS: browsers drop Secure cookies sent over plain HTTP.
  COOKIE_SECURE: z.enum( [ 'true', 'false' ] ).default( 'false' )
    .transform( ( value ) => value === 'true' ),
  AWS_REGION: z.string().min( 1 ),
  // Local only: points the SDK at LocalStack.
  AWS_ENDPOINT_URL: z.url().optional(),
  S3_POSTERS_BUCKET: z.string().min( 1 ),
  SQS_BOOKING_QUEUE_URL: z.url(),
  SNS_CONFIRMATIONS_TOPIC_ARN: z.string().startsWith( 'arn:' ),
  METRICS_NAMESPACE: z.string().min( 1 ),
  // AWS only: where secrets are read from at startup.
  SSM_PARAMETER_PATH: z.string().startsWith( '/' ).optional(),
} )

export type Config = z.infer<typeof envSchema>

export const parseConfig = ( env: Record<string, string | undefined> ): Config =>
  envSchema.parse( env )

// In AWS the two secrets come from Parameter Store, so they are never written to disk.
export const loadConfig = async ( env: Record<string, string | undefined> ): Promise<Config> => {
  const path = env.SSM_PARAMETER_PATH
  if( !path ) {
    return parseConfig( env )
  }
  const client = createSsmClient( {
    region: env.AWS_REGION ?? '', endpoint: env.AWS_ENDPOINT_URL,
  } )
  const { DATABASE_URL, JWT_SECRET } = await readParameters( client, path )
  return parseConfig( { ...env, DATABASE_URL, JWT_SECRET } )
}

export const config = await loadConfig( process.env )
