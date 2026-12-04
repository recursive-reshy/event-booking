// Packages
import { PrismaPg } from '@prisma/adapter-pg'
// Local
import { config } from '#src/config.js'
import { PrismaClient } from '#src/generated/prisma/client.js'

const adapter = new PrismaPg( { connectionString: config.DATABASE_URL } )

export const prisma = new PrismaClient( { adapter } )
