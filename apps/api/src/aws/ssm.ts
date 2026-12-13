// Packages
import { paginateGetParametersByPath, SSMClient } from '@aws-sdk/client-ssm'

// Credentials come from the default chain: the instance role in AWS, dummies from .env locally.
export const createSsmClient = (
  { region, endpoint }: { region: string, endpoint?: string | undefined },
): SSMClient => new SSMClient( { region, ...( endpoint ? { endpoint } : {} ) } )

// Every parameter directly under the path, decrypted: { DATABASE_URL: '…' }.
export const readParameters = async (
  client: SSMClient,
  path: string,
): Promise<Record<string, string>> => {
  const values: Record<string, string> = {}
  const pages = paginateGetParametersByPath( { client }, { Path: path, WithDecryption: true } )
  for await( const { Parameters = [] } of pages ) {
    for( const { Name, Value } of Parameters ) {
      if( Name && Value !== undefined ) {
        values[ Name.slice( Name.lastIndexOf( '/' ) + 1 ) ] = Value
      }
    }
  }
  return values
}
