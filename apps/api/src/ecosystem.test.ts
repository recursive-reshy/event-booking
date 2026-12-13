// Node
import { createRequire } from 'node:module'
// Packages
import { describe, expect, it } from 'vitest'

type App = {
  name: string
  script: string
  cwd: string
  out_file: string
  error_file: string
  kill_timeout: number
}

const { apps } = createRequire( import.meta.url )(
  '../../../infra/ecosystem.config.cjs',
) as { apps: App[] }

describe( 'infra/ecosystem.config.cjs', () => {
  it( 'runs the built API and worker from apps/api', () => {
    expect( apps.map( ( { name, script } ) => [ name, script ] ) ).toEqual( [
      [ 'api', 'dist/src/server.js' ],
      [ 'worker', 'dist/src/worker.js' ],
    ] )
    for( const { cwd } of apps ) {
      expect( cwd ).toMatch( /\/apps\/api$/ )
    }
  } )

  it( 'writes one log file per process where the CloudWatch agent reads', () => {
    for( const app of apps ) {
      expect( app.out_file ).toBe( `/var/log/event-booking/${app.name}.log` )
      expect( app.error_file ).toBe( app.out_file )
    }
  } )

  it( 'gives each process longer to stop than the 10 s shutdown grace', () => {
    for( const { kill_timeout } of apps ) {
      expect( kill_timeout ).toBeGreaterThan( 10_000 )
    }
  } )
} )
