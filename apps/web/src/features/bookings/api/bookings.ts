import {
  bookingAcceptedSchema, bookingSchema,
  type Booking, type BookingAccepted, type CreateBookingRequest,
} from '@event-booking/shared'
import { z } from 'zod'
import { request } from '../../../lib/request'

export const createBooking = ( body: CreateBookingRequest ): Promise<BookingAccepted> =>
  request( '/api/bookings', bookingAcceptedSchema, { method: 'POST', body } )

export const getBooking = ( id: string ): Promise<Booking> =>
  request( `/api/bookings/${ encodeURIComponent( id ) }`, bookingSchema )

export const listMyBookings = (): Promise<Booking[]> =>
  request( '/api/me/bookings', z.array( bookingSchema ) )
