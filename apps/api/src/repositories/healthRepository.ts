// Local
import { prisma } from './prismaClient.js'

export type HealthRepository = { ping: () => Promise<void> }

export const healthRepository: HealthRepository = {
  ping: async () => {
    await prisma.$queryRaw`SELECT 1`
  },
}
