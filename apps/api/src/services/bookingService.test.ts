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
