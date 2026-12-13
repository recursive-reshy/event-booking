// Node
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
// Packages
import request from 'supertest'
import {
  afterAll, beforeAll, describe, expect, it,
} from 'vitest'
// Local
import { createApp } from '#src/app.js'
import { appDependencies } from '#src/test-support/appDependencies.js'

let webDir: string

beforeAll( () => {
  webDir = mkdtempSync( join( tmpdir(), 'web-' ) )
  writeFileSync( join( webDir, 'index.html' ), '<title>Event booking</title>' )
  writeFileSync( join( webDir, 'app.js' ), 'export {}' )
} )

afterAll( () => { rmSync( webDir, { recursive: true } ) } )

const app = () => createApp( appDependencies( { webDir } ) )

describe( 'the built web app', () => {
  it( 'serves its files', async () => {
    const response = await request( app() ).get( '/app.js' )

    expect( response.status ).toBe( 200 )
    expect( response.text ).toBe( 'export {}' )
  } )

  it.each( [ '/', '/events/123' ] )( 'returns index.html for GET %s', async ( path ) => {
    const response = await request( app() ).get( path )

    expect( response.status ).toBe( 200 )
    expect( response.text ).toContain( 'Event booking' )
  } )

  it( 'still answers unknown API routes with JSON 404', async () => {
    const response = await request( app() ).get( '/api/nothing' )

    expect( response.status ).toBe( 404 )
    expect( response.body ).toMatchObject( { error: { code: 'NOT_FOUND' } } )
  } )

  it( 'answers only GETs with the page', async () => {
    const response = await request( app() ).post( '/events' )

    expect( response.status ).toBe( 404 )
  } )
} )
