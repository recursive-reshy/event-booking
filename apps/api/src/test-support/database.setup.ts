// Packages
import { afterAll, beforeEach } from 'vitest'
// Local
import { prisma } from '#src/repositories/prismaClient.js'
import { assertLocalDatabase } from './integrationEnv.js'

type TableRow = { tablename: string }

const truncateAll = async (): Promise<void> => {
  const tables = await prisma.$queryRaw<TableRow[]>`
    SELECT tablename FROM pg_tables
    WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`
  if( tables.length === 0 ) {
    return
  }
  const list = tables.map( ( { tablename } ) => `"public"."${ tablename }"` ).join( ', ' )
  await prisma.$executeRawUnsafe( `TRUNCATE ${ list } RESTART IDENTITY CASCADE` )
}

assertLocalDatabase( process.env.DATABASE_URL )

beforeEach( truncateAll )

afterAll( async () => {
  await prisma.$disconnect()
} )
