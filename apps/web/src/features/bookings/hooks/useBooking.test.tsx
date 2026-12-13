import { QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook } from '@testing-library/react'
import type { ReactElement, ReactNode } from 'react'
import {
  afterEach, beforeEach, describe, expect, it, vi,
} from 'vitest'
import { createQueryClient } from '../../../queryClient'
import { getBooking } from '../api/bookings'
import { confirmed, failed, pending } from '../fixtures/bookings'
import { useBooking } from './useBooking'

vi.mock( '../api/bookings' )

const watch = () => {
  const queryClient = createQueryClient()
  const invalidate = vi.spyOn( queryClient, 'invalidateQueries' )
  const wrapper = ( { children }: { children: ReactNode } ): ReactElement =>
    <QueryClientProvider client={ queryClient }>{ children }</QueryClientProvider>
  const { result } = renderHook( () => useBooking( pending.id ), { wrapper } )
  return { result, invalidate }
}

const pass = ( ms: number ): Promise<void> =>
  act( async () => { await vi.advanceTimersByTimeAsync( ms ) } )

describe( 'useBooking', () => {
  beforeEach( () => {
    vi.useFakeTimers()
    vi.mocked( getBooking ).mockReset()
  } )

  afterEach( () => { vi.useRealTimers() } )

  it.each( [ confirmed, failed ] )(
    'asks every second until the booking is $status, then stops',
    async ( settled ) => {
      vi.mocked( getBooking ).mockResolvedValueOnce( pending ).mockResolvedValue( settled )

      const { result, invalidate } = watch()
      await pass( 10 )
      expect( result.current.data?.status ).toBe( 'PENDING' )
      expect( invalidate ).not.toHaveBeenCalled()

      await pass( 1000 )
      expect( result.current.data?.status ).toBe( settled.status )
      // Seats and the booking list are now out of date.
      expect( invalidate ).toHaveBeenCalledWith( { queryKey: [ 'events' ] } )
      expect( invalidate ).toHaveBeenCalledWith( { queryKey: [ 'bookings', 'mine' ] } )

      await pass( 5000 )
      expect( getBooking ).toHaveBeenCalledTimes( 2 )
    },
  )
} )
