import { createEventRequestSchema, type CreateEventRequest } from '@event-booking/shared'

// datetime-local wants local time without a zone: YYYY-MM-DDTHH:mm.
export const toLocalInput = ( iso: string ): string => {
  const date = new Date( iso )
  const local = new Date( date.getTime() - date.getTimezoneOffset() * 60_000 )
  return local.toISOString().slice( 0, 16 )
}

export type ReadEventForm = { values: CreateEventRequest } | { problem: string }

export const readEventForm = ( form: FormData ): ReadEventForm => {
  const text = ( name: string ): string => String( form.get( name ) ?? '' )
  const startsAt = new Date( text( 'startsAt' ) )
  const parsed = createEventRequestSchema.safeParse( {
    title: text( 'title' ),
    description: text( 'description' ),
    venue: text( 'venue' ),
    startsAt: Number.isNaN( startsAt.getTime() ) ? '' : startsAt.toISOString(),
    capacity: Number( text( 'capacity' ) ),
  } )
  if( !parsed.success ) {
    const fields = parsed.error.issues.map( ( issue ) => issue.path.join( '.' ) )
    return { problem: `Check these fields: ${ fields.join( ', ' ) }` }
  }
  return { values: parsed.data }
}
