// Packages
import { describe, expect, it } from 'vitest'
// Local
import { applyIntegrationEnv, assertLocalDatabase } from './integrationEnv.js'

describe( 'assertLocalDatabase', () => {
  it( 'accepts a local database', () => {
    expect( () => assertLocalDatabase( 'postgresql://u:p@localhost:5432/db' ) ).not.toThrow()
  } )

  it( 'rejects a remote or missing database', () => {
    const remote = 'postgresql://u:p@db.example.com:5432/db'
    expect( () => assertLocalDatabase( remote ) ).toThrow( 'local database' )
    expect( () => assertLocalDatabase( undefined ) ).toThrow( 'local database' )
  } )
} )

describe( 'applyIntegrationEnv', () => {
  it( 'keeps values already set and always uses the test database', () => {
    const env: NodeJS.ProcessEnv = {
      APP_GROUP: 'Group9',
      DATABASE_URL: 'postgresql://u:p@db.example.com:5432/live',
    }

    applyIntegrationEnv( env )

    expect( env.APP_GROUP ).toBe( 'Group9' )
    expect( env.DATABASE_URL ).toContain( 'localhost:5432/event_booking_test' )
  } )
} )
