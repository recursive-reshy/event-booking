// Packages
import * as ssm from '@aws-sdk/client-ssm'
import {
  describe, expect, it, vi,
} from 'vitest'
// Local
import { createSsmClient, readParameters } from './ssm.js'

const path = '/group2/event-booking/'

describe( 'readParameters', () => {
  it( 'reads every page, decrypted, keyed by the name after the path', async () => {
    const client = createSsmClient( { region: 'ap-southeast-1' } )
    // send is overloaded (promise or callback), which the mock's types can't express.
    const send = vi.spyOn( client, 'send' )
      .mockResolvedValueOnce( {
        Parameters: [ { Name: `${path}DATABASE_URL`, Value: 'url' } ], NextToken: 'next',
      } as never )
      .mockResolvedValueOnce( {
        Parameters: [ { Name: `${path}JWT_SECRET`, Value: 'secret' } ],
      } as never )

    await expect( readParameters( client, path ) )
      .resolves.toEqual( { DATABASE_URL: 'url', JWT_SECRET: 'secret' } )

    const [ command ] = send.mock.calls[ 0 ] ?? []
    expect( command ).toBeInstanceOf( ssm.GetParametersByPathCommand )
    expect( command?.input ).toMatchObject( { Path: path, WithDecryption: true } )
    expect( send ).toHaveBeenCalledTimes( 2 )
  } )
} )
