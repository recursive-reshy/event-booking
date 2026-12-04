// Local
import type { PrismaClient } from '#src/generated/prisma/client.js'
import { passwordService } from '#src/services/passwordService.js'

const USERS = [
  { email: 'admin@example.com', name: 'Admin', role: 'ADMIN' },
  { email: 'alice@example.com', name: 'Alice', role: 'USER' },
  { email: 'bob@example.com', name: 'Bob', role: 'USER' },
] as const

// title, venue, days from now, capacity. The small one is for demonstrating "sold out".
const EVENTS = [
  [ 'Cloud Computing Meetup', 'Millennium Point', 7, 80 ],
  [ 'Indie Night Live', 'The Sunflower Lounge', 14, 120 ],
  [ 'Startup Pitch Evening', 'STEAMhouse', 21, 60 ],
  [ 'Intimate Acoustic Set', 'Kitchen Garden', 28, 10 ],
  [ 'Spring Food Festival', 'Centenary Square', 45, 500 ],
  [ 'Graduate Careers Fair', 'Curzon Building', 60, 300 ],
] as const

type SeedOptions = { password: string, now?: Date }

// Upserts with empty updates, so running it again changes nothing.
export const seedDatabase = async (
  prisma: PrismaClient,
  { password, now = new Date() }: SeedOptions,
): Promise<void> => {
  const passwordHash = await passwordService.hash( password )
  for( const user of USERS ) {
    await prisma.user.upsert( {
      where: { email: user.email },
      update: {},
      create: { ...user, passwordHash },
    } )
  }

  for( const [ index, [ title, venue, days, capacity ] ] of EVENTS.entries() ) {
    // Fixed ids make the events findable on the next run.
    const id = `00000000-0000-4000-8000-${ String( index + 1 ).padStart( 12, '0' ) }`
    const startsAt = new Date( now.getTime() + days * 86_400_000 )
    const description = `${ title } at ${ venue }.`
    await prisma.event.upsert( {
      where: { id },
      update: {},
      create: { id, title, description, venue, startsAt, capacity, seatsLeft: capacity },
    } )
  }
}
