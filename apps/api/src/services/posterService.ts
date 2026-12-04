// Node
import { randomUUID } from 'node:crypto'
// Packages
import type { Event, PosterContentType, PosterUpload } from '@event-booking/shared'
// Local
import type { PosterStorage } from '#src/aws/s3.js'
import { AppError } from '#src/errors.js'
import type { EventRepository } from '#src/repositories/eventRepository.js'
import { eventNotFound, toEventDto } from './eventService.js'

export type PosterService = {
  startUpload: ( eventId: string, contentType: PosterContentType ) => Promise<PosterUpload>
  confirmUpload: ( eventId: string, key: string ) => Promise<Event>
}

type Dependencies = { eventRepo: EventRepository, storage: PosterStorage }

const EXTENSIONS: Record<PosterContentType, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}

const FILE_NAME = /^[0-9a-f-]{36}\.(jpg|png|webp)$/

export const createPosterService = ( { eventRepo, storage }: Dependencies ): PosterService => {
  const requireEvent = async ( id: string ): Promise<void> => {
    if( !await eventRepo.findById( id ) ) {
      throw eventNotFound()
    }
  }

  return {
    startUpload: async ( eventId, contentType ) => {
      await requireEvent( eventId )
      // A new key each time: browsers never show a stale poster from cache.
      const key = `posters/${ eventId }/${ randomUUID() }.${ EXTENSIONS[ contentType ] }`
      return { ...await storage.presignPost( { key, contentType } ), key }
    },
    confirmUpload: async ( eventId, key ) => {
      await requireEvent( eventId )
      // The client sends the key back, so accept only the shape issued for this event.
      const prefix = `posters/${ eventId }/`
      if( !key.startsWith( prefix ) || !FILE_NAME.test( key.slice( prefix.length ) ) ) {
        throw new AppError( 400, 'INVALID_POSTER_KEY', 'That key does not belong to this event' )
      }
      if( !await storage.exists( key ) ) {
        throw new AppError( 409, 'UPLOAD_NOT_FOUND', 'The poster has not been uploaded' )
      }
      return toEventDto( await eventRepo.setPosterKey( eventId, key ), storage )
    },
  }
}
