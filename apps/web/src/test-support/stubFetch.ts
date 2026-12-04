import { vi, type Mock } from 'vitest'

export type StubResponse = { status?: number, body?: unknown }

type Handler = StubResponse | ( () => StubResponse )

const toResponse = ( { status = 200, body }: StubResponse ): Response =>
  new Response( body === undefined ? null : JSON.stringify( body ), { status } )

// Answers fetch by "METHOD url"; anything not listed fails the test loudly.
export const stubFetch = ( handlers: Record<string, Handler> ): Mock<typeof fetch> => {
  const fake = vi.fn<typeof fetch>( ( input, init ) => {
    const key = `${ init?.method ?? 'GET' } ${ String( input ) }`
    const handler = handlers[ key ]
    if( !handler ) {
      return Promise.reject( new Error( `Unexpected request: ${ key }` ) )
    }
    return Promise.resolve( toResponse( typeof handler === 'function' ? handler() : handler ) )
  } )
  vi.stubGlobal( 'fetch', fake )
  return fake
}
