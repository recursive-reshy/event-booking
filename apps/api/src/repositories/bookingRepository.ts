// Packages
import type { BookingFailureReason, BookingStatus } from '@event-booking/shared'
// Local
import { prisma } from './prismaClient.js'

export type NewBooking = {
  userId: string
  eventId: string
  quantity: number
}

export type BookingRecord = {
  id: string
  userId: string
  quantity: number
  status: BookingStatus
  failureReason: BookingFailureReason | null
  createdAt: Date
  event: { id: string, title: string, venue: string, startsAt: Date }
}

export type ConfirmResult = {
  outcome: 'CONFIRMED' | 'SOLD_OUT' | 'ALREADY_PROCESSED'
  booking: BookingRecord
}

export type BookingRepository = {
  create: ( booking: NewBooking ) => Promise<BookingRecord>
  findById: ( id: string ) => Promise<BookingRecord | null>
  listByUser: ( userId: string ) => Promise<BookingRecord[]>
  // null: no such booking
  confirm: ( id: string ) => Promise<ConfirmResult | null>
}

const select = {
  id: true,
  userId: true,
  quantity: true,
  status: true,
  failureReason: true,
  createdAt: true,
  event: { select: { id: true, title: true, venue: true, startsAt: true } },
} as const

type Row = Omit<BookingRecord, 'failureReason'> & { failureReason: string | null }

// The column is plain text; only the worker writes it, with the shared reasons.
const toRecord = ( row: Row ): BookingRecord =>
  ( { ...row, failureReason: row.failureReason as BookingFailureReason | null } )

export const bookingRepository: BookingRepository = {
  create: async ( booking ) =>
    toRecord( await prisma.booking.create( { data: booking, select } ) ),
  findById: async ( id ) => {
    const row = await prisma.booking.findUnique( { where: { id }, select } )
    return row && toRecord( row )
  },
  listByUser: async ( userId ) => {
    const rows = await prisma.booking.findMany( {
      where: { userId }, orderBy: { createdAt: 'desc' }, select,
    } )
    return rows.map( toRecord )
  },
  confirm: ( id ) => prisma.$transaction( async ( tx ) => {
    // Lock the booking so a redelivered message waits, then sees it is no longer PENDING.
    await tx.$queryRaw`SELECT 1 FROM "Booking" WHERE id = ${ id }::uuid FOR UPDATE`
    const current = await tx.booking.findUnique( { where: { id }, select } )
    if( !current ) {
      return null
    }
    if( current.status !== 'PENDING' ) {
      return { outcome: 'ALREADY_PROCESSED', booking: toRecord( current ) }
    }
    // One conditional UPDATE: the database decides who gets the last seats.
    const { count } = await tx.event.updateMany( {
      where: { id: current.event.id, seatsLeft: { gte: current.quantity } },
      data: { seatsLeft: { decrement: current.quantity } },
    } )
    const outcome = count === 1 ? 'CONFIRMED' : 'SOLD_OUT'
    const updated = await tx.booking.update( {
      where: { id },
      data: count === 1 ? { status: 'CONFIRMED' } : { status: 'FAILED', failureReason: outcome },
      select,
    } )
    return { outcome, booking: toRecord( updated ) }
  } ),
}
