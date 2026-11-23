import { cookies } from 'next/headers'
import { getSessionUser as getTursoSessionUser } from '@/lib/auth'
import { SESSION_COOKIE_NAME } from '@/lib/auth-constants'

export interface SessionUser {
  uid: string
  email: string | null
  emailVerified: boolean
  role: string
  name: string
  status: string
}

/**
 * Resolve the current user from the httpOnly session cookie. Sessions are
 * looked up in Turso; revoked/expired sessions and suspended accounts fail
 * closed. Call at request time only (never during static prerender).
 */
export async function getSessionUser(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value
    const user = await getTursoSessionUser(token)
    if (!user) return null
    return {
      uid: user.id,
      email: user.email,
      emailVerified: user.email_verified === 1,
      role: user.role,
      name: user.full_name || user.display_name || user.email.split('@')[0] || user.email,
      status: user.account_status,
    }
  } catch {
    return null
  }
}

export async function getCurrentUserId(): Promise<string | null> {
  return (await getSessionUser())?.uid ?? null
}

export async function getVerifiedUserId(): Promise<string | null> {
  const user = await getSessionUser()
  return user && user.emailVerified ? user.uid : null
}

/** Read the raw session token from the cookie (for explicit revocation). */
export async function getSessionToken(): Promise<string | undefined> {
  const cookieStore = await cookies()
  return cookieStore.get(SESSION_COOKIE_NAME)?.value
}
