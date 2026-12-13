// Node
import { readFileSync } from 'node:fs'
import { parseEnv } from 'node:util'
// Packages
import { SSMClient } from '@aws-sdk/client-ssm'
import {
  describe, expect, it, vi,
} from 'vitest'
// Local
import { loadConfig, parseConfig } from './config.js'

const required = {
  APP_GROUP: 'Group2',
  DATABASE_URL: 'postgresql://u:p@localhost:5432/db',
  JWT_SECRET: 'a-secret-that-is-at-least-32-characters',
  AWS_REGION: 'ap-southeast-1',
  S3_POSTERS_BUCKET: 'group2-event-posters',
  SQS_BOOKING_QUEUE_URL: 'https://sqs.ap-southeast-1.amazonaws.com/1/Group2_Booking_Queue',
  SNS_CONFIRMATIONS_TOPIC_ARN: 'arn:aws:sns:ap-southeast-1:1:Group2_Booking_Confirmations',
  METRICS_NAMESPACE: 'Group2/EventBooking',
}

describe( 'parseConfig', () => {
  it( 'applies defaults and leaves the optional variables unset', () => {
    expect( parseConfig( required ) ).toEqual( {
      ...required,
      NODE_ENV: 'development',
      PORT: 3000,
      LOG_LEVEL: 'info',
      COOKIE_SECURE: false,
    } )
  } )

  it( 'reads the port as a number and keeps the optional variables', () => {
    const config = parseConfig( {
      ...required,
      PORT: '8080',
      AWS_ENDPOINT_URL: 'http://localhost:4566',
      SSM_PARAMETER_PATH: '/group2/event-booking/',
    } )

    expect( config.PORT ).toBe( 8080 )
    expect( config.AWS_ENDPOINT_URL ).toBe( 'http://localhost:4566' )
    expect( config.SSM_PARAMETER_PATH ).toBe( '/group2/event-booking/' )
  } )

  it( 'turns COOKIE_SECURE into a boolean', () => {
    expect( parseConfig( { ...required, COOKIE_SECURE: 'true' } ).COOKIE_SECURE ).toBe( true )
    expect( parseConfig( { ...required, COOKIE_SECURE: 'false' } ).COOKIE_SECURE ).toBe( false )
  } )

  it.each( Object.keys( required ) )( 'rejects a missing %s', ( name ) => {
    expect( () => parseConfig( { ...required, [ name ]: undefined } ) ).toThrow( name )
  } )

  it.each( [
    [ 'NODE_ENV', 'staging' ],
    [ 'PORT', 'abc' ],
    [ 'LOG_LEVEL', 'loud' ],
    [ 'APP_GROUP', 'Team3' ],
    [ 'DATABASE_URL', 'not-a-url' ],
    [ 'JWT_SECRET', 'too-short' ],
    [ 'AWS_ENDPOINT_URL', 'not-a-url' ],
    [ 'COOKIE_SECURE', 'yes' ],
  ] )( 'rejects an invalid %s', ( name, value ) => {
    expect( () => parseConfig( { ...required, [ name ]: value } ) ).toThrow( name )
  } )

  it( 'accepts .env.example as it is', () => {
    const example = parseEnv( readFileSync( '.env.example', 'utf8' ) )

    expect( () => parseConfig( example ) ).not.toThrow()
  } )
} )

describe( 'loadConfig', () => {
  const { DATABASE_URL, JWT_SECRET, ...nonSecret } = required
  const path = '/group2/event-booking/'

  const mockSsm = ( parameters: Record<string, string> ) =>
    vi.spyOn( SSMClient.prototype, 'send' ).mockResolvedValue( {
      Parameters: Object.entries( parameters )
        .map( ( [ name, Value ] ) => ( { Name: `${path}${name}`, Value } ) ),
    } as never )

  it( 'leaves SSM alone when SSM_PARAMETER_PATH is unset', async () => {
    const send = mockSsm( {} )

    await expect( loadConfig( required ) ).resolves.toEqual( parseConfig( required ) )
    expect( send ).not.toHaveBeenCalled()
  } )

  it( 'takes the secrets from the parameter path', async () => {
    mockSsm( { DATABASE_URL, JWT_SECRET } )

    const config = await loadConfig( { ...nonSecret, SSM_PARAMETER_PATH: path } )

    expect( config.DATABASE_URL ).toBe( DATABASE_URL )
    expect( config.JWT_SECRET ).toBe( JWT_SECRET )
  } )

  it( 'lets no other parameter override the environment', async () => {
    mockSsm( { DATABASE_URL, JWT_SECRET, APP_GROUP: 'Group9' } )

    const config = await loadConfig( { ...nonSecret, SSM_PARAMETER_PATH: path } )

    expect( config.APP_GROUP ).toBe( 'Group2' )
  } )

  it( 'rejects when a secret is not in the parameter path', async () => {
    mockSsm( { DATABASE_URL } )

    await expect( loadConfig( { ...nonSecret, SSM_PARAMETER_PATH: path } ) )
      .rejects.toThrow( 'JWT_SECRET' )
  } )
} )
