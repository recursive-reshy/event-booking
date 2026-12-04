// Node
import { readFileSync } from 'node:fs'
import { parseEnv } from 'node:util'
// Packages
import { describe, expect, it } from 'vitest'
// Local
import { parseConfig } from './config.js'

const required = {
  APP_GROUP: 'Group3',
  DATABASE_URL: 'postgresql://u:p@localhost:5432/db',
  JWT_SECRET: 'a-secret-that-is-at-least-32-characters',
  AWS_REGION: 'ap-southeast-1',
  S3_POSTERS_BUCKET: 'group3-event-posters',
  SQS_BOOKING_QUEUE_URL: 'https://sqs.ap-southeast-1.amazonaws.com/1/Group3_Booking_Queue',
  SNS_CONFIRMATIONS_TOPIC_ARN: 'arn:aws:sns:ap-southeast-1:1:Group3_Booking_Confirmations',
  METRICS_NAMESPACE: 'Group3/EventBooking',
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
      SSM_PARAMETER_PATH: '/group3/event-booking/',
    } )

    expect( config.PORT ).toBe( 8080 )
    expect( config.AWS_ENDPOINT_URL ).toBe( 'http://localhost:4566' )
    expect( config.SSM_PARAMETER_PATH ).toBe( '/group3/event-booking/' )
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
