import { z } from 'zod'

export const healthResponseSchema = z.object( {
  status: z.enum( [ 'ok', 'degraded' ] ),
  database: z.enum( [ 'up', 'down' ] ),
} )

export type HealthResponse = z.infer<typeof healthResponseSchema>

export * from './auth.js'
export * from './events.js'
export * from './bookings.js'
