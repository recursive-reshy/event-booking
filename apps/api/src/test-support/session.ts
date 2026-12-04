// Packages
import type { Role } from '@event-booking/shared'
// Local
import type { AppDependencies } from '#src/app.js'

export const cookieFor = async ( deps: AppDependencies, role: Role ): Promise<string> =>
  `token=${ await deps.tokenService.sign( { userId: 'user-1', role } ) }`
