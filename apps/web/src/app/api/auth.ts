import {
  userSchema, type LoginRequest, type RegisterRequest, type User,
} from '@event-booking/shared'
import { ApiError } from '../../lib/apiError'
import { request, send } from '../../lib/request'

// null: nobody is signed in, which is an answer rather than a failure.
export const getMe = async (): Promise<User | null> => {
  try {
    return await request( '/api/auth/me', userSchema )
  } catch( error ) {
    if( error instanceof ApiError && error.status === 401 ) {
      return null
    }
    throw error
  }
}

export const logIn = ( body: LoginRequest ): Promise<User> =>
  request( '/api/auth/login', userSchema, { method: 'POST', body } )

export const register = ( body: RegisterRequest ): Promise<User> =>
  request( '/api/auth/register', userSchema, { method: 'POST', body } )

export const logOut = async (): Promise<void> => {
  await send( '/api/auth/logout', { method: 'POST' } )
}
