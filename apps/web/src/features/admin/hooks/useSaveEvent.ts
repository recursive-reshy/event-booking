import type { CreateEventRequest, Event as EventItem } from '@event-booking/shared'
import { useMutation, useQueryClient, type UseMutationResult } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { queryKeys } from '../../../lib/queryKeys'
import { createEvent, updateEvent, uploadPoster } from '../api/admin'

type Save<T> = UseMutationResult<EventItem, Error, T>

function useRefreshEvents(): () => Promise<void> {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries( { queryKey: queryKeys.events } )
}

// A new event goes straight to its own page, where a poster can be added.
export function useCreateEvent(): Save<CreateEventRequest> {
  const navigate = useNavigate()
  const refresh = useRefreshEvents()
  return useMutation( {
    mutationFn: createEvent,
    onSuccess: async ( { id } ) => {
      await refresh()
      await navigate( `/admin/events/${ id }` )
    },
  } )
}

export function useUpdateEvent( id: string ): Save<CreateEventRequest> {
  return useMutation( {
    mutationFn: ( values: CreateEventRequest ) => updateEvent( id, values ),
    onSuccess: useRefreshEvents(),
  } )
}

export function useUploadPoster( id: string ): Save<File> {
  return useMutation( {
    mutationFn: ( file: File ) => uploadPoster( id, file ),
    onSuccess: useRefreshEvents(),
  } )
}
