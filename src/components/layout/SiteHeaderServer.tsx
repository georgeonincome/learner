import { getSessionUser } from '@/lib/session'
import { SiteHeader } from './SiteHeader'

/**
 * Server-seeded navigation. The real Turso session is resolved on the server so
 * the first HTML paint already contains the correct logged-in / logged-out
 * navbar — no flash of "STUDENT LOGIN" for an authenticated learner.
 */
export async function SiteHeaderServer() {
  const user = await getSessionUser()
  return (
    <SiteHeader
      initialUser={user ? { name: user.name, email: user.email ?? undefined } : null}
    />
  )
}
