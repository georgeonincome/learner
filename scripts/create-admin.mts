/**
 * Bootstrap a platform administrator in the local Turso database.
 *
 *   npx tsx scripts/create-admin.mts admin@example.com 'StrongPassword123!'
 *
 * Environment alternatives: ADMIN_EMAIL / ADMIN_PASSWORD.
 * Idempotent: updates the password and privileges of an existing account.
 */
import { createClient } from '@libsql/client'

const email = (process.argv[2] || process.env.ADMIN_EMAIL || '').trim().toLowerCase()
const password = process.argv[3] || process.env.ADMIN_PASSWORD || ''

if (!email || !password || password.length < 8) {
  console.error('Usage: npx tsx scripts/create-admin.mts <email> <password-min-8-chars>')
  process.exit(1)
}

const client = createClient({
  url: process.env.TURSO_DATABASE_URL || 'file:local.db',
  authToken: process.env.TURSO_AUTH_TOKEN,
})

// Inline a minimal scrypt implementation so this script works without the app
// build and imports only the already-installed libSQL client.
const { randomBytes, scryptSync } = await import('node:crypto')
const salt = randomBytes(16).toString('hex')
const hash = `${salt}:${scryptSync(password, salt, 64).toString('hex')}`
const id = `usr_${randomBytes(12).toString('hex')}`

await client.execute({
  sql: `INSERT INTO users (id, email, password_hash, full_name, display_name, email_verified, role, account_status)
        VALUES (?, ?, ?, 'Platform Administrator', 'Administrator', 1, 'super_admin', 'active')
        ON CONFLICT(email) DO UPDATE SET password_hash = excluded.password_hash,
          email_verified = 1, role = 'super_admin', account_status = 'active'`,
  args: [id, email, hash],
})
const rows = await client.execute({ sql: 'SELECT id FROM users WHERE email = ?', args: [email] })
const userId = String(rows.rows[0]?.id ?? id)
const role = await client.execute({ sql: "SELECT id FROM roles WHERE slug = 'super_admin'" })
if (role.rows[0]) {
  await client.execute({
    sql: 'INSERT OR IGNORE INTO user_roles (auth_user_id, role_id, granted_by) VALUES (?, ?, ?)',
    args: [userId, role.rows[0].id, 'bootstrap'],
  })
}
await client.execute({
  sql: `INSERT INTO profiles (auth_user_id, full_name, display_name, email, role, account_status)
        VALUES (?, 'Platform Administrator', 'Administrator', ?, 'super_admin', 'active')
        ON CONFLICT(auth_user_id) DO UPDATE SET email = excluded.email, role = excluded.role, account_status = excluded.account_status`,
  args: [userId, email],
})
console.log(`✅ Administrator ready: ${email}`)
console.log('   Sign in at /signin, then open /admin.')
await client.close()
