// Packages
import { posterConfirmRequestSchema, posterUploadRequestSchema } from '@event-booking/shared'
import type { RequestHandler } from 'express'
// Local
import type { PosterService } from '#src/services/posterService.js'
import { readEventId } from './eventController.js'
import { parseBody } from './parseBody.js'

export type PosterController = Record<'startUpload' | 'confirmUpload', RequestHandler>

export const createPosterController = (
  { posterService }: { posterService: PosterService },
): PosterController => ( {
  startUpload: async ( req, res ) => {
    const id = readEventId( req )
    const { contentType } = parseBody( posterUploadRequestSchema, req.body )
    res.json( await posterService.startUpload( id, contentType ) )
  },
  confirmUpload: async ( req, res ) => {
    const id = readEventId( req )
    const { key } = parseBody( posterConfirmRequestSchema, req.body )
    res.json( await posterService.confirmUpload( id, key ) )
  },
} )
