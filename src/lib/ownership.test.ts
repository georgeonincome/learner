import { describe, expect, it } from 'vitest'
import { randomUUID } from 'node:crypto'
import { getTursoClient } from '@/lib/turso'
import { grantEntitlement, revokeEntitlement } from '@/lib/entitlements'
import { getProductOwnership, dashboardHref } from '@/lib/ownership'

const uid = `own-test-${randomUUID()}`
const courseId = 91000000 + Math.floor(Math.random() * 100000)
const bookId = 92000000 + Math.floor(Math.random() * 100000)

async function seed() {
  await getTursoClient().execute({
    sql: `INSERT OR IGNORE INTO users (id, email, password_hash, full_name, display_name, account_status, email_verified)
          VALUES (?, ?, 'x', 'Ownership Test', 'Ownership Test', 'active', 1)`,
    args: [uid, `${uid}@test.local`],
  })
  await getTursoClient().execute({
    sql: `INSERT OR REPLACE INTO courses (id, slug, title, status) VALUES (?, ?, 'Ownership Test Course', 'published')`,
    args: [courseId, `own-test-${courseId}`],
  })
  await getTursoClient().execute({
    sql: `INSERT OR REPLACE INTO books (id, slug, title, access, status) VALUES (?, ?, 'Ownership Test Book', 'free', 'published')`,
    args: [bookId, `own-test-${bookId}`],
  })
}

describe('getProductOwnership', () => {
  it('is not owned with no grant', async () => {
    await seed()
    expect((await getProductOwnership(uid, 'course', courseId)).owned).toBe(false)
    expect((await getProductOwnership(null, 'course', courseId)).owned).toBe(false)
  })

  it('is owned via an active entitlement', async () => {
    await seed()
    await grantEntitlement({ uid, entityType: 'course', entityId: courseId, source: 'purchase', sourceRef: 'test' })
    const own = await getProductOwnership(uid, 'course', courseId)
    expect(own.owned).toBe(true)
    expect(own.source).toBe('purchase')
    await revokeEntitlement(uid, 'course', courseId)
    expect((await getProductOwnership(uid, 'course', courseId)).owned).toBe(false)
  })

  it('is owned via an active enrollment (course)', async () => {
    await seed()
    await getTursoClient().execute({
      sql: `INSERT OR REPLACE INTO enrollments (id, auth_user_id, course_id, status) VALUES (?, ?, ?, 'active')`,
      args: [`enr-${uid}`, uid, String(courseId)],
    })
    const own = await getProductOwnership(uid, 'course', courseId)
    expect(own.owned).toBe(true)
    expect(own.source).toBe('enrollment')
    await getTursoClient().execute({ sql: 'DELETE FROM enrollments WHERE id = ?', args: [`enr-${uid}`] })
  })

  it('is owned via a legacy purchase grant (book)', async () => {
    await seed()
    await getTursoClient().execute({
      sql: `INSERT OR REPLACE INTO access_grants (id, auth_user_id, entity_type, entity_id) VALUES (?, ?, 'book', ?)`,
      args: [`grant-${uid}`, uid, bookId],
    })
    const own = await getProductOwnership(uid, 'book', bookId)
    expect(own.owned).toBe(true)
    expect(own.source).toBe('purchase')
    await getTursoClient().execute({ sql: 'DELETE FROM access_grants WHERE id = ?', args: [`grant-${uid}`] })
  })

  it('maps entity types to dashboard destinations', () => {
    expect(dashboardHref('book')).toBe('/dashboard/library')
    expect(dashboardHref('course')).toBe('/dashboard/courses')
  })
})