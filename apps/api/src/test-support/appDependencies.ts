// Packages
import { vi } from 'vitest'
// Local
import type { AppDependencies } from '#src/app.js'
import { createLogger } from '#src/logger.js'
import { createTokenService } from '#src/services/tokenService.js'
import { eventDto } from './eventDto.js'

// Everything createApp needs, with services mocked; override what the test is about.
export const appDependencies = (
  overrides: Partial<AppDependencies> = {},
): AppDependencies => ( {
  logger: createLogger( 'silent' ),
  healthService: { check: vi.fn().mockResolvedValue( true ) },
  authService: { register: vi.fn(), login: vi.fn(), currentUser: vi.fn() },
  eventService: {
    listUpcoming: vi.fn().mockResolvedValue( [ eventDto ] ),
    get: vi.fn().mockResolvedValue( eventDto ),
    create: vi.fn().mockResolvedValue( eventDto ),
    update: vi.fn().mockResolvedValue( eventDto ),
  },
  posterService: { startUpload: vi.fn(), confirmUpload: vi.fn() },
  bookingService: {
    request: vi.fn().mockResolvedValue( {
      id: '00000000-0000-4000-8000-000000000002', status: 'PENDING',
    } ),
    get: vi.fn().mockResolvedValue( {} ),
    listMine: vi.fn().mockResolvedValue( [] ),
  },
  tokenService: createTokenService( { secret: 'a-secret-that-is-at-least-32-characters' } ),
  cookieSecure: false,
  ...overrides,
} )
