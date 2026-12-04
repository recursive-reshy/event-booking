// Packages
import { pino, type DestinationStream, type Logger } from 'pino'
// Local
import { config, type Config } from './config.js'

// JSON lines on stdout by default; the CloudWatch agent ships them.
export const createLogger = (
  level: Config[ 'LOG_LEVEL' ],
  destination?: DestinationStream,
): Logger => pino( { level }, destination )

export const logger = createLogger( config.LOG_LEVEL )
