import { z } from 'zod'

const emailSchema = z.string().trim().toLowerCase().pipe( z.email() )

// bcrypt only reads the first 72 bytes, so longer passwords are refused, not truncated.
const passwordSchema = z.string()
  .refine( ( value ) => new TextEncoder().encode( value ).length <= 72, 'Password is too long' )

export const roleSchema = z.enum( [ 'USER', 'ADMIN' ] )

export const registerRequestSchema = z.object( {
  email: emailSchema,
  name: z.string().trim().min( 1 ).max( 100 ),
  password: passwordSchema.min( 8 ),
} )

export const loginRequestSchema = z.object( {
  email: emailSchema,
  password: passwordSchema.min( 1 ),
} )

export const userSchema = z.object( {
  id: z.uuid(),
  email: z.email(),
  name: z.string(),
  role: roleSchema,
} )

export type Role = z.infer<typeof roleSchema>
export type RegisterRequest = z.infer<typeof registerRequestSchema>
export type LoginRequest = z.infer<typeof loginRequestSchema>
export type User = z.infer<typeof userSchema>
