// Node
import { execFileSync } from 'node:child_process'
// Local
import { assertLocalDatabase } from './integrationEnv.js'

// Runs once before the integration suite: bring the test database up to the latest migration.
export const setup = (): void => {
  assertLocalDatabase( process.env.DATABASE_URL )
  execFileSync( 'pnpm', [ 'exec', 'prisma', 'migrate', 'deploy' ], {
    stdio: 'inherit',
    env: process.env,
  } )
}
