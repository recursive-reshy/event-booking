// Packages
import { createEventRequestSchema, updateEventRequestSchema } from '@event-booking/shared'
import type { Request, RequestHandler } from 'express'
import { z } from 'zod'
// Local
import { eventNotFound, type EventService } from '#src/services/eventService.js'
import { parseBody } from './parseBody.js'

export type EventController = Record<'list' | 'get' | 'create' | 'update', RequestHandler>

// An id that is not a UUID can't match anything, and would upset the database.
export const readEventId = ( req: Request ): string => {
  const id = z.uuid().safeParse( req.params.id )
  if( !id.success ) {
    throw eventNotFound()
  }
  return id.data
}

export const createEventController = (
  { eventService }: { eventService: EventService },
): EventController => ( {
  list: async ( _req, res ) => {
    res.json( await eventService.listUpcoming() )
  },
  get: async ( req, res ) => {
    res.json( await eventService.get( readEventId( req ) ) )
  },
  create: async ( req, res ) => {
    const input = parseBody( createEventRequestSchema, req.body )
    res.status( 201 ).json( await eventService.create( input ) )
  },
  update: async ( req, res ) => {
    const id = readEventId( req )
    const changes = parseBody( updateEventRequestSchema, req.body )
    res.json( await eventService.update( id, changes ) )
  },
} )
