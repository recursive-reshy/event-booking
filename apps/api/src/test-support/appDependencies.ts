// Packages
import { vi } from 'vitest'
// Local
import type { AppDependencies } from '#src/app.js'
import { createLogger } from '#src/logger.js'
import { createTokenService } from '#src/services/tokenService.js'

// Everything createApp needs, with services mocked; override what the test is about.
export const appDependencies = (
  overrides: Partial<AppDependencies> = {},
): AppDependencies => ( {
  logger: createLogger( 'silent' ),
  healthService: { check: vi.fn().mockResolvedValue( true ) },
  authService: { register: vi.fn(), login: vi.fn(), currentUser: vi.fn() },
  tokenService: createTokenService( { secret: 'a-secret-that-is-at-least-32-characters' } ),
  cookieSecure: false,
  ...overrides,
} )
