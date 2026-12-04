const dateTime = new Intl.DateTimeFormat( 'en-GB', { dateStyle: 'medium', timeStyle: 'short' } )

// In the reader's own time zone.
export const formatDateTime = ( iso: string ): string => dateTime.format( new Date( iso ) )

export const formatSeats = ( seatsLeft: number ): string => {
  if( seatsLeft === 0 ) {
    return 'Sold out'
  }
  return `${ seatsLeft } ${ seatsLeft === 1 ? 'seat' : 'seats' } left`
}
