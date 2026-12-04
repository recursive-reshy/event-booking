// Packages
import { z } from 'zod'
// Local
import { prisma } from '#src/repositories/prismaClient.js'
import { seedDatabase } from './seedData.js'

// No default: the same script seeds the deployed database.
const { SEED_PASSWORD } = z.object( { SEED_PASSWORD: z.string().min( 8 ) } ).parse( process.env )

try {
  await seedDatabase( prisma, { password: SEED_PASSWORD } )
  process.stdout.write( 'Seeded users and events\n' )
} finally {
  await prisma.$disconnect()
}
