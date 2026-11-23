/**
 * Seed CLI (audit G26/G27): applies migrations then imports the full reference
 * dataset into Turso. Idempotent. Run: npx tsx scripts/seed.ts
 * Requires TURSO_DATABASE_URL (default file:local.db). No production keys.
 *
 * Turso is the single source of truth for content, identity and commerce.
 * No external identity or database service is required.
 */
import { execFileSync } from 'node:child_process'
import path from 'node:path'

const root = process.cwd()
const env = { ...process.env, TURSO_DATABASE_URL: process.env.TURSO_DATABASE_URL || 'file:local.db' }
console.log('🌱 seed: migrate →', env.TURSO_DATABASE_URL)
execFileSync('npx', ['tsx', path.join(root, 'scripts/migrate.mts')], { stdio: 'inherit', env })
console.log('🌱 seed: import reference dataset (courses / books / blog posts)')
execFileSync('npx', ['tsx', path.join(root, 'scripts/seed-reference.mts')], { stdio: 'inherit', env })
console.log('🎉 seed complete')
