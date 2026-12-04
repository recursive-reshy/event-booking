// Node
import { existsSync } from 'node:fs'
// Packages
import { defineConfig } from 'vitest/config'
// Local
import { applyIntegrationEnv } from './src/test-support/integrationEnv.js'

// Integration tests run against docker compose (Postgres + LocalStack).
// .env may override names such as APP_GROUP; the database is always the local test one.
if( existsSync( '.env' ) ) {
  process.loadEnvFile( '.env' )
}
applyIntegrationEnv( process.env )

export default defineConfig( {
  resolve: {
    conditions: [ 'development' ],
  },
  test: {
    globalSetup: [ './src/test-support/migrate.globalSetup.ts' ],
    setupFiles: [ './src/test-support/database.setup.ts' ],
    include: [ 'src/**/*.int.test.ts' ],
    passWithNoTests: true,
    testTimeout: 60_000,
    hookTimeout: 60_000,
    fileParallelism: false,
  },
} )
