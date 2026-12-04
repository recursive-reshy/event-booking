// Node
import { existsSync } from 'node:fs'
// Packages
import { defineConfig } from 'prisma/config'

if( existsSync( '.env' ) ) {
  process.loadEnvFile( '.env' )
}

// `prisma generate` needs no database, so a missing URL must not fail the build.
export default defineConfig( {
  schema: 'prisma/schema.prisma',
  datasource: { url: process.env.DATABASE_URL ?? '' },
} )
