'use client'

/**
 * Browser-side authentication client. All identity operations call our own
 * Turso-backed API; no third-party auth SDK is used.
 */

export interface AuthUser {
  id: string
  email: string
  name: string
  emailVerified: boolean
  role: string
  status: string
}

/**
 * Only allow same-origin, path-style redirect targets. Without this, a
 * `?callbackUrl=//evil.example` query parameter turns login into an open redirect.
 */
export function safeCallbackUrl(value: string | null | undefined, fallback = '/'): string {
  if (!value) return fallback
  try {
    const url = new URL(value, window.location.origin)
    if (url.origin !== window.location.origin) return fallback
    // Reject protocol-relative and encoded variants that resolve off-origin.
    if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/%')) return fallback
    return `${url.pathname}${url.search}${url.hash}` || fallback
  } catch {
    return fallback
  }
}

async function call<T>(path: string, body?: unknown, method = 'POST'): Promise<T> {
  const res = await fetch(path, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
    credentials: 'same-origin',
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status})`)
  return data as T
}

export async function signUp(email: string, password: string, extra: { firstName?: string; lastName?: string; phone?: string } = {}): Promise<AuthUser> {
  const data = await call<{ user: AuthUser; devVerificationToken?: string }>('/api/auth/register', { email, password, ...extra })
  // Local/dev transports have no email provider: auto-verify when the server
  // returns the one-time token. In production the token is emailed instead.
  if (data.devVerificationToken) {
    await verifyEmailCode(data.devVerificationToken)
    data.user.emailVerified = true
  }
  return data.user
}

export async function signIn(email: string, password: string, remember = false): Promise<AuthUser> {
  const data = await call<{ user: AuthUser }>('/api/auth/login', { email, password, remember })
  return data.user
}

export async function requestEmailVerification(): Promise<{ devVerificationToken?: string }> {
  return call<{ ok: boolean; devVerificationToken?: string }>('/api/auth/resend-verification', {})
}

export async function requestPasswordReset(email: string): Promise<{ devResetToken?: string }> {
  return call<{ ok: boolean; devResetToken?: string }>('/api/auth/request-reset', { email })
}

export async function verifyEmailCode(token: string): Promise<void> {
  await call('/api/auth/verify-email', { token })
}

export async function resetPasswordConfirm(token: string, newPassword: string): Promise<void> {
  await call('/api/auth/reset-password', { token, password: newPassword })
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  await call('/api/auth/change-password', { currentPassword, newPassword })
}

export async function changeEmail(newEmail: string): Promise<void> {
  await call('/api/auth/profile', { email: newEmail }, 'PATCH')
}

export async function updateDisplayName(firstName: string, lastName: string): Promise<void> {
  await call('/api/auth/profile', { firstName, lastName }, 'PATCH')
}

export async function signOut(): Promise<void> {
  await call('/api/auth/logout', {})
}

/** Deprecated no-op kept for older callers; the session cookie is set by /api/auth/login. */
export async function getIdToken(): Promise<string | null> {
  return null
}
