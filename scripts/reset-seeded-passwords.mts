/**
 * Give every seeded account a known password so the seeded users can log in.
 * The original hashes are scrypt salted and cannot be reversed; this resets
 * them. Use only for development / demo databases.
 *
 *   npx tsx scripts/reset-seeded-passwords.mts              # local.db
 *   TURSO_DATABASE_URL=libsql://... TURSO_AUTH_TOKEN=... npx tsx scripts/reset-seeded-passwords.mts
 *
 * Optional: PASSWORD='YourStrongPassword!' in the environment.
 */
import { createClient } from '@libsql/client'
import { randomBytes, scrypt } from 'node:crypto'
import { promisify } from 'node:util'

const scryptAsync = promisify(scrypt) as (password: string, salt: string, keylen: number) => Promise<Buffer>
const password = process.env.PASSWORD || 'SavvyPro2026!'
if (password.length < 8) throw new Error('PASSWORD must be at least 8 characters')

const client = createClient({
  url: process.env.TURSO_DATABASE_URL || 'file:local.db',
  authToken: process.env.TURSO_AUTH_TOKEN,
})

const users = await client.execute('SELECT id, email, role FROM users ORDER BY email')
for (const user of users.rows) {
  const salt = randomBytes(16).toString('hex')
  const derived = await scryptAsync(password, salt, 64)
  await client.execute({
    sql: `UPDATE users SET password_hash = ?, email_verified = 1, account_status = 'active',
          updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
    args: [`${salt}:${derived.toString('hex')}`, String(user.id)],
  })
  console.log(`${String(user.email)} | ${password} | role=${String(user.role)}`)
}
console.log(`Reset ${users.rows.length} accounts in ${process.env.TURSO_DATABASE_URL || 'file:local.db'}`)
