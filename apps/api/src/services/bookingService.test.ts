// Packages
import {
  describe, expect, it, vi,
} from 'vitest'
// Local
import { bookingRecord, fakeBookingRepo, fakeQueue } from '#src/test-support/bookings.js'
import { eventDependencies, eventRecord } from '#src/test-support/events.js'
import { createBookingService } from './bookingService.js'

const setup = () => {
  const { eventRepo } = eventDependencies()
  const deps = { eventRepo, bookingRepo: fakeBookingRepo(), queue: fakeQueue() }
  return { deps, service: createBookingService( deps ) }
}

const { userId } = bookingRecord
const input = { eventId: eventRecord.id, quantity: 2 }

describe( 'bookingService.request', () => {
  it( 'saves a pending booking, then queues it', async () => {
    const { deps, service } = setup()

    await expect( service.request( userId, input ) )
      .resolves.toEqual( { id: bookingRecord.id, status: 'PENDING' } )

    expect( deps.bookingRepo.create ).toHaveBeenCalledWith( { userId, ...input } )
    expect( deps.queue.send ).toHaveBeenCalledWith( bookingRecord.id )
    expect( deps.bookingRepo.create ).toHaveBeenCalledBefore( vi.mocked( deps.queue.send ) )
  } )

  it( 'accepts a request for exactly the seats left', async () => {
    const { deps, service } = setup()
    vi.mocked( deps.eventRepo.findById ).mockResolvedValue( { ...eventRecord, seatsLeft: 2 } )

    await expect( service.request( userId, input ) ).resolves.toMatchObject( { status: 'PENDING' } )
  } )

  it.each( [
    [ null, 404, 'EVENT_NOT_FOUND' ],
    [ { ...eventRecord, seatsLeft: 1 }, 409, 'SOLD_OUT' ],
  ] )( 'refuses %o without saving or queueing', async ( event, status, code ) => {
    const { deps, service } = setup()
    vi.mocked( deps.eventRepo.findById ).mockResolvedValue( event )

    await expect( service.request( userId, input ) ).rejects.toMatchObject( { status, code } )

    expect( deps.bookingRepo.create ).not.toHaveBeenCalled()
    expect( deps.queue.send ).not.toHaveBeenCalled()
  } )

  it( 'passes a queue failure on to the caller', async () => {
    const { deps, service } = setup()
    vi.mocked( deps.queue.send ).mockRejectedValue( new Error( 'SQS down' ) )

    await expect( service.request( userId, input ) ).rejects.toThrow( 'SQS down' )
  } )
} )

const dto = {
  id: bookingRecord.id,
  quantity: 2,
  status: 'PENDING',
  failureReason: null,
  createdAt: '2030-01-01T10:00:00.000Z',
  event: { id: eventRecord.id, title: 'Gig', venue: 'Hall', startsAt: '2030-01-02T19:00:00.000Z' },
}

describe( 'bookingService.get', () => {
  it( 'returns the owner their booking, without the user id', async () => {
    await expect( setup().service.get( userId, bookingRecord.id ) ).resolves.toEqual( dto )
  } )

  it.each( [
    [ 'someone else\'s', bookingRecord ],
    [ 'a missing', null ],
  ] )( 'answers 404 for %s booking', async ( _name, record ) => {
    const { deps, service } = setup()
    vi.mocked( deps.bookingRepo.findById ).mockResolvedValue( record )

    await expect( service.get( 'another-user', bookingRecord.id ) )
      .rejects.toMatchObject( { status: 404, code: 'BOOKING_NOT_FOUND' } )
  } )
} )

describe( 'bookingService.listMine', () => {
  it( 'lists the bookings of that user', async () => {
    const { deps, service } = setup()

    await expect( service.listMine( userId ) ).resolves.toEqual( [ dto ] )

    expect( deps.bookingRepo.listByUser ).toHaveBeenCalledWith( userId )
  } )
} )
