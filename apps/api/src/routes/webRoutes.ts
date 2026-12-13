// Packages
import express, { Router } from 'express'

// The built React app. Any other GET is a client-side route, so it gets index.html.
export const createWebRouter = ( webDir: string ): Router => {
  const router = Router()
  router.use( express.static( webDir ) )
  router.get( '/{*splat}', ( _req, res ) => {
    res.sendFile( 'index.html', { root: webDir } )
  } )
  return router
}
