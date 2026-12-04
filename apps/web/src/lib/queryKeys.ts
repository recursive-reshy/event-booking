export const queryKeys = {
  me: [ 'me' ] as const,
  events: [ 'events' ] as const,
  event: ( id: string ) => [ 'events', id ] as const,
  // Everything under it belongs to the signed-in user.
  bookings: [ 'bookings' ] as const,
  myBookings: [ 'bookings', 'mine' ] as const,
  booking: ( id: string ) => [ 'bookings', id ] as const,
}
