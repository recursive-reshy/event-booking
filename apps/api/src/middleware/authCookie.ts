export const AUTH_COOKIE = 'token'

// The only cookie the API reads. A JWT needs no URL decoding.
export const readAuthCookie = ( header: string | undefined ): string | undefined => {
  const prefix = `${ AUTH_COOKIE }=`
  const pair = header?.split( ';' )
    .map( ( part ) => part.trim() )
    .find( ( part ) => part.startsWith( prefix ) )
  return pair?.slice( prefix.length ) || undefined
}
