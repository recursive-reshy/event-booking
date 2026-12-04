import { describe, expect, it } from 'vitest'
import { loginRequestSchema, registerRequestSchema, userSchema } from './index.js'

const valid = { email: 'ada@example.com', name: 'Ada', password: 'correct-horse' }

describe( 'registerRequestSchema', () => {
  it( 'trims the name and normalises the email', () => {
    const parsed = registerRequestSchema.parse( {
      ...valid, email: '  Ada@Example.COM ', name: ' Ada ',
    } )

    expect( parsed ).toEqual( valid )
  } )

  it.each( [
    [ 'email', 'not-an-email' ],
    [ 'name', '   ' ],
    [ 'name', 'a'.repeat( 101 ) ],
    [ 'password', 'short' ],
    // bcrypt ignores everything past 72 bytes; this is 37 characters but 74 bytes.
    [ 'password', 'é'.repeat( 37 ) ],
  ] )( 'rejects a bad %s', ( field, value ) => {
    expect( registerRequestSchema.safeParse( { ...valid, [ field ]: value } ).success )
      .toBe( false )
  } )

  it( 'drops a role sent by the client', () => {
    const parsed = registerRequestSchema.parse( { ...valid, role: 'ADMIN' } )

    expect( parsed ).not.toHaveProperty( 'role' )
  } )
} )

describe( 'loginRequestSchema', () => {
  it( 'normalises the email the same way and requires a password', () => {
    expect( loginRequestSchema.parse( { email: 'ADA@example.com', password: 'x' } ).email )
      .toBe( 'ada@example.com' )
    expect( loginRequestSchema.safeParse( { email: valid.email, password: '' } ).success )
      .toBe( false )
  } )
} )

describe( 'userSchema', () => {
  it( 'strips everything but the public fields', () => {
    const dto = {
      id: '00000000-0000-4000-8000-000000000001',
      email: valid.email,
      name: valid.name,
      role: 'USER',
    }

    expect( userSchema.parse( { ...dto, passwordHash: 'secret' } ) ).toEqual( dto )
  } )
} )
