import { randomBytes, scrypt as scryptCb, timingSafeEqual, createHash } from 'node:crypto'
import { promisify } from 'node:util'
import { query, getTursoClient } from '@/lib/turso'

/**
 * First-party authentication service. All identity data — credentials,
 * sessions, verification and reset tokens — lives in Turso. Passwords are
 * hashed with scrypt (salted, 64-byte output); only SHA-256 token hashes are
 * persisted, never the raw tokens.
 */

const scrypt = promisify(scryptCb) as (password: string, salt: string, keylen: number) => Promise<Buffer>
const SESSION_TTL_DAYS = 5
const REMEMBER_TTL_DAYS = 30
const EMAIL_TOKEN_HOURS = 24
const RESET_TOKEN_HOURS = 1

export interface UserRow {
  id: string
  email: string
  password_hash: string
  full_name: string
  first_name: string
  last_name: string
  display_name: string
  email_verified: number
  role: string
  account_status: string
  phone: string | null
  country: string | null
  bio: string
  avatar_media_id: string | null
  created_at: string
  updated_at: string
  last_login_at: string | null
}

export interface PublicUser {
  id: string
  email: string
  name: string
  emailVerified: boolean
  role: string
  status: string
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex')
  const derived = await scrypt(password, salt, 64)
  return `${salt}:${derived.toString('hex')}`
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  try {
    const [salt, key] = stored.split(':')
    if (!salt || !key) return false
    const derived = await scrypt(password, salt, 64)
    const expected = Buffer.from(key, 'hex')
    return derived.length === expected.length && timingSafeEqual(derived, expected)
  } catch {
    return false
  }
}

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

function newToken(): string {
  return randomBytes(32).toString('hex')
}

function iso(days = 0, hours = 0): string {
  return new Date(Date.now() + days * 86_400_000 + hours * 3_600_000).toISOString()
}

async function syncProfile(user: UserRow): Promise<void> {
  await getTursoClient().execute({
    sql: `INSERT INTO profiles (auth_user_id, full_name, first_name, last_name, display_name, email,
                                phone, role, account_status, country, bio, avatar_media_id)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(auth_user_id) DO UPDATE SET
            full_name = excluded.full_name, first_name = excluded.first_name,
            last_name = excluded.last_name, display_name = excluded.display_name,
            email = excluded.email, phone = excluded.phone, role = excluded.role,
            account_status = excluded.account_status, country = excluded.country,
            bio = excluded.bio, avatar_media_id = excluded.avatar_media_id`,
    args: [user.id, user.full_name, user.first_name, user.last_name, user.display_name, user.email,
      user.phone, user.role, user.account_status, user.country, user.bio, user.avatar_media_id],
  })
}

export async function getUserByEmail(email: string): Promise<UserRow | null> {
  const rows = await query<UserRow>('SELECT * FROM users WHERE email = ? COLLATE NOCASE LIMIT 1', [email.trim()])
  return rows[0] ?? null
}

export async function getUserById(id: string): Promise<UserRow | null> {
  const rows = await query<UserRow>('SELECT * FROM users WHERE id = ? LIMIT 1', [id])
  return rows[0] ?? null
}

export function toPublicUser(user: UserRow): PublicUser {
  return {
    id: user.id,
    email: user.email,
    name: user.full_name || user.display_name || user.email.split('@')[0] || user.email,
    emailVerified: user.email_verified === 1,
    role: user.role,
    status: user.account_status,
  }
}

export interface RegisterInput {
  email: string
  password: string
  firstName?: string
  lastName?: string
  phone?: string
}

export async function registerUser(input: RegisterInput): Promise<UserRow> {
  const email = input.email.trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Enter a valid email address.')
  if (input.password.length < 8) throw new Error('Password must be at least 8 characters.')
  if (await getUserByEmail(email)) throw new Error('An account with this email already exists.')

  const id = `usr_${randomBytes(12).toString('hex')}`
  const fullName = `${input.firstName ?? ''} ${input.lastName ?? ''}`.trim()
  const passwordHash = await hashPassword(input.password)
  await getTursoClient().execute({
    sql: `INSERT INTO users (id, email, password_hash, full_name, first_name, last_name, display_name, phone)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [id, email, passwordHash, fullName, input.firstName ?? '', input.lastName ?? '', fullName, input.phone ?? null],
  })
  const user = await getUserById(id)
  if (!user) throw new Error('Could not create account')
  await syncProfile(user)
  return user
}

/** Authenticate with email + password. Returns null on any failure. */
export async function authenticate(email: string, password: string): Promise<UserRow | null> {
  const user = await getUserByEmail(email)
  if (!user || user.account_status !== 'active') return null
  if (!(await verifyPassword(password, user.password_hash))) return null
  await getTursoClient().execute({ sql: 'UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE id = ?', args: [user.id] })
  return user
}

export async function createSession(userId: string, rememberMe = false): Promise<string> {
  const token = newToken()
  const ttl = rememberMe ? REMEMBER_TTL_DAYS : SESSION_TTL_DAYS
  await getTursoClient().execute({
    sql: 'INSERT INTO sessions (token_hash, user_id, expires_at, remember_me) VALUES (?, ?, ?, ?)',
    args: [hashToken(token), userId, iso(ttl), rememberMe ? 1 : 0],
  })
  return token
}

export async function getSessionUser(token: string | undefined | null): Promise<UserRow | null> {
  if (!token) return null
  try {
    const rows = await query<{ user_id: string; expires_at: string }>(
      'SELECT user_id, expires_at FROM sessions WHERE token_hash = ? LIMIT 1', [hashToken(token)],
    )
    const session = rows[0]
    if (!session) return null
    if (new Date(session.expires_at).getTime() <= Date.now()) {
      await getTursoClient().execute({ sql: 'DELETE FROM sessions WHERE token_hash = ?', args: [hashToken(token)] })
      return null
    }
    const user = await getUserById(session.user_id)
    if (!user || user.account_status !== 'active') return null
    return user
  } catch {
    return null
  }
}

export async function deleteSession(token: string | undefined | null): Promise<void> {
  if (!token) return
  await getTursoClient().execute({ sql: 'DELETE FROM sessions WHERE token_hash = ?', args: [hashToken(token)] })
}

export async function deleteAllSessions(userId: string): Promise<void> {
  await getTursoClient().execute({ sql: 'DELETE FROM sessions WHERE user_id = ?', args: [userId] })
}

export async function createEmailVerificationToken(userId: string): Promise<string> {
  const token = newToken()
  await getTursoClient().execute({
    sql: `INSERT INTO email_verification_tokens (token_hash, user_id, expires_at) VALUES (?, ?, ?)`,
    args: [hashToken(token), userId, iso(0, EMAIL_TOKEN_HOURS)],
  })
  return token
}

export async function verifyEmailToken(token: string): Promise<boolean> {
  const rows = await query<{ user_id: string; expires_at: string }>(
    'SELECT user_id, expires_at FROM email_verification_tokens WHERE token_hash = ? LIMIT 1', [hashToken(token)],
  )
  const row = rows[0]
  if (!row || new Date(row.expires_at).getTime() <= Date.now()) return false
  await getTursoClient().execute({ sql: 'UPDATE users SET email_verified = 1 WHERE id = ?', args: [row.user_id] })
  await getTursoClient().execute({ sql: 'DELETE FROM email_verification_tokens WHERE token_hash = ?', args: [hashToken(token)] })
  return true
}

export async function markEmailVerified(userId: string): Promise<void> {
  await getTursoClient().execute({ sql: 'UPDATE users SET email_verified = 1 WHERE id = ?', args: [userId] })
}

export async function createPasswordResetToken(userId: string): Promise<string> {
  const token = newToken()
  await getTursoClient().execute({
    sql: 'INSERT INTO password_reset_tokens (token_hash, user_id, expires_at) VALUES (?, ?, ?)',
    args: [hashToken(token), userId, iso(0, RESET_TOKEN_HOURS)],
  })
  return token
}

export async function resetPassword(token: string, newPassword: string): Promise<boolean> {
  if (newPassword.length < 8) return false
  const rows = await query<{ user_id: string; expires_at: string }>(
    'SELECT user_id, expires_at FROM password_reset_tokens WHERE token_hash = ? LIMIT 1', [hashToken(token)],
  )
  const row = rows[0]
  if (!row || new Date(row.expires_at).getTime() <= Date.now()) return false
  const hash = await hashPassword(newPassword)
  await getTursoClient().execute({
    sql: 'UPDATE users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', args: [hash, row.user_id],
  })
  await getTursoClient().execute({ sql: 'DELETE FROM password_reset_tokens WHERE token_hash = ?', args: [hashToken(token)] })
  await deleteAllSessions(row.user_id)
  return true
}

export async function changePassword(userId: string, currentPassword: string, newPassword: string): Promise<boolean> {
  const user = await getUserById(userId)
  if (!user || !(await verifyPassword(currentPassword, user.password_hash)) || newPassword.length < 8) return false
  const hash = await hashPassword(newPassword)
  await getTursoClient().execute({
    sql: 'UPDATE users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', args: [hash, userId],
  })
  await deleteAllSessions(userId)
  return true
}

export async function updateUser(userId: string, patch: Partial<Pick<UserRow,
  'full_name' | 'first_name' | 'last_name' | 'display_name' | 'phone' | 'country' | 'bio' | 'avatar_media_id' | 'email'>>): Promise<UserRow | null> {
  const keys = Object.keys(patch).filter((k) => patch[k as keyof typeof patch] !== undefined)
  if (keys.length) {
    const sets = keys.map((k) => `${k} = ?`).join(', ')
    const args: (string | null)[] = keys.map((k) => (patch as Record<string, string | null>)[k] ?? null)
    await getTursoClient().execute({ sql: `UPDATE users SET ${sets}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, args: [...args, userId] })
  }
  const user = await getUserById(userId)
  if (user) await syncProfile(user)
  return user
}

export async function setUserRole(userId: string, role: string): Promise<void> {
  await getTursoClient().execute({ sql: 'UPDATE users SET role = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', args: [role, userId] })
  await getTursoClient().execute({ sql: 'UPDATE profiles SET role = ? WHERE auth_user_id = ?', args: [role, userId] })

  // Keep the relational RBAC roles in sync with the legacy role column.
  // Previously the admin "role" dropdown updated only `users.role`, which no
  // admin API consults — so it never actually granted or removed access.
  const { listRoles, getRolesForUser, assignRole, removeRole } = await import('@/lib/rbac')
  const available = await listRoles()
  const known = new Set(available.map((r) => r.slug))
  for (const slug of await getRolesForUser(userId)) {
    if (slug !== role && slug !== 'student') await removeRole(userId, slug)
  }
  if (known.has(role)) await assignRole(userId, role)
  if (role !== 'student' && known.has('student')) await assignRole(userId, 'student')
}

export async function setAccountStatus(userId: string, status: 'active' | 'suspended' | 'deleted'): Promise<void> {
  await getTursoClient().execute({ sql: 'UPDATE users SET account_status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', args: [status, userId] })
  await getTursoClient().execute({
    sql: `UPDATE profiles SET account_status = ?, deleted_at = CASE WHEN ? = 'deleted' THEN datetime('now') ELSE NULL END WHERE auth_user_id = ?`,
    args: [status, status, userId],
  })
  if (status !== 'active') await deleteAllSessions(userId)
}

export async function listUsers(search = '', limit = 200): Promise<UserRow[]> {
  const q = `%${search}%`
  const where = search ? 'WHERE email LIKE ? OR full_name LIKE ? OR id LIKE ?' : ''
  const args: (string | number)[] = search ? [q, q, q, limit] : [limit]
  return query<UserRow>(`SELECT * FROM users ${where} ORDER BY created_at DESC LIMIT ?`, args)
}
