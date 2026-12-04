// Local
import { prisma } from './prismaClient.js'

export type NewEvent = {
  title: string
  description: string
  venue: string
  startsAt: Date
  capacity: number
}

export type EventRecord = NewEvent & {
  id: string
  seatsLeft: number
  posterKey: string | null
}

export type EventChanges = { [ K in keyof NewEvent ]?: NewEvent[ K ] | undefined }

export type EventRepository = {
  listUpcoming: ( now: Date ) => Promise<EventRecord[]>
  findById: ( id: string ) => Promise<EventRecord | null>
  create: ( event: NewEvent ) => Promise<EventRecord>
  // null: no such event
  update: ( id: string, changes: EventChanges ) => Promise<EventRecord | 'BELOW_BOOKED' | null>
  setPosterKey: ( id: string, posterKey: string ) => Promise<EventRecord>
}

const select = {
  id: true,
  title: true,
  description: true,
  venue: true,
  startsAt: true,
  capacity: true,
  seatsLeft: true,
  posterKey: true,
} as const

type Defined<T> = { [ K in keyof T ]?: Exclude<T[ K ], undefined> }

// Drops absent fields: Prisma's types want them missing rather than undefined.
const defined = <T extends object>( changes: T ): Defined<T> => Object.fromEntries(
  Object.entries( changes ).filter( ( [ , value ] ) => value !== undefined ),
) as Defined<T>

export const eventRepository: EventRepository = {
  listUpcoming: ( now ) => prisma.event.findMany( {
    where: { startsAt: { gte: now } }, orderBy: { startsAt: 'asc' }, select,
  } ),
  findById: ( id ) => prisma.event.findUnique( { where: { id }, select } ),
  create: ( event ) => prisma.event.create( {
    data: { ...event, seatsLeft: event.capacity }, select,
  } ),
  update: ( id, changes ) => prisma.$transaction( async ( tx ) => {
    // Lock the row so no booking can take a seat between reading and writing.
    await tx.$queryRaw`SELECT 1 FROM "Event" WHERE id = ${ id }::uuid FOR UPDATE`
    const current = await tx.event.findUnique( { where: { id }, select } )
    if( !current ) {
      return null
    }
    const capacity = changes.capacity ?? current.capacity
    const seatsLeft = current.seatsLeft + capacity - current.capacity
    if( seatsLeft < 0 ) {
      return 'BELOW_BOOKED'
    }
    return tx.event.update( {
      where: { id }, data: { ...defined( changes ), seatsLeft }, select,
    } )
  } ),
  setPosterKey: ( id, posterKey ) => prisma.event.update( {
    where: { id }, data: { posterKey }, select,
  } ),
}
