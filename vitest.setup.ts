import fs from 'node:fs'
import path from 'node:path'
import { createClient } from '@libsql/client'

// Deterministic local DB for integration tests; no external services needed.
const dbFile = path.join(process.cwd(), '.tmp-test.db')

process.env.TURSO_DATABASE_URL = `file:${dbFile}`
process.env.FLW_SECRET_KEY = 'FLWSECK_TEST-local-integration'
process.env.FLW_PUBLIC_KEY = 'FLWPUBK_TEST-local-integration'
process.env.FLW_WEBHOOK_SECRET_HASH = 'local-webhook-hash'
process.env.NEXT_PUBLIC_BASE_URL = 'http://127.0.0.1:3000'

// setupFiles run once per test file. Re-applying every migration each time made
// the suite take minutes. Initialise the schema once per worker process instead.
const g = globalThis as unknown as { __savvyTestDbReady?: boolean }
if (!g.__savvyTestDbReady) {
  if (fs.existsSync(dbFile)) fs.unlinkSync(dbFile)
  const client = createClient({ url: process.env.TURSO_DATABASE_URL })
  const dir = path.join(process.cwd(), 'database/migrations')
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.sql')).sort()
  for (const file of files) {
    const sql = fs.readFileSync(path.join(dir, file), 'utf8')
    // Strip -- line comments first: a ';' inside a comment would otherwise
    // split a statement in half and produce a SQLite syntax error.
    const statements = sql
      .split('\n')
      .map((line) => line.replace(/--.*$/, ''))
      .join('\n')
      .split(';')
      .map((s) => s.trim())
      .filter(Boolean)
    for (const stmt of statements) await client.execute(stmt)
  }
  await client.close()
  g.__savvyTestDbReady = true
}
