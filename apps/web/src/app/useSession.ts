import type { LoginRequest, RegisterRequest, User } from '@event-booking/shared'
import {
  useMutation, useQueryClient, type UseMutationResult,
} from '@tanstack/react-query'
import { queryKeys } from '../lib/queryKeys'
import { logIn, logOut, register } from './api/auth'

// Records who is signed in now, and forgets the previous person's bookings.
function useSetMe(): ( user: User | null ) => void {
  const queryClient = useQueryClient()
  return ( user ) => {
    queryClient.removeQueries( { queryKey: queryKeys.bookings } )
    queryClient.setQueryData( queryKeys.me, user )
  }
}

export function useLogIn(): UseMutationResult<User, Error, LoginRequest> {
  return useMutation( { mutationFn: logIn, onSuccess: useSetMe() } )
}

export function useRegister(): UseMutationResult<User, Error, RegisterRequest> {
  return useMutation( { mutationFn: register, onSuccess: useSetMe() } )
}

export function useLogOut(): UseMutationResult<void, Error, void> {
  const setMe = useSetMe()
  return useMutation( { mutationFn: () => logOut(), onSuccess: () => { setMe( null ) } } )
}
