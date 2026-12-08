import { describe, expect, it, vi } from 'vitest'
import { getTursoClient, query } from '../src/lib/turso'
import { addItem, getCart, removeProductItems } from '../src/lib/cart'
import { grantEntitlement, canUserAccessResource } from '../src/lib/entitlements'

const mocks = vi.hoisted(() => ({ uid: 'regression-user' as string | null }))
vi.mock('@/lib/session', () => ({
  getCurrentUserId: async () => mocks.uid,
  getSessionUser: async () =>
    mocks.uid
      ? { uid: mocks.uid, email: 'regression@lena.local', emailVerified: true, role: 'student', name: 'Regression Learner' }
      : null,
  getVerifiedUserId: async () => mocks.uid,
}))

describe('regression: commerce and entitlement fixes', () => {
  it('product 50150 keeps a $0 pay-what-you-want price (captured checkout)', async () => {
    const rows = await query<{ price: number; price_type: string }>(
      "SELECT price, price_type FROM prices WHERE entity_type = 'book' AND entity_id = 50150",
    )
    expect(rows.length).toBe(1)
    expect(Number(rows[0]!.price)).toBe(0)
    // Migration 0023 restored the captured "Pay what you want, including $0"
    // behaviour for this and three other free book resources.
    expect(rows[0]!.price_type).toBe('PWYW')
  })

  it('removing a free book does not remove a course with the same numeric id', async () => {
    const key = `test:regression:${Date.now()}`
    const sharedId = 89000001 + Math.floor(Math.random() * 1000)
    await getTursoClient().execute({
      sql: `INSERT OR REPLACE INTO books (id, slug, title, description, access, status) VALUES (?, ?, ?, ?, 'free', 'published')`,
      args: [sharedId, `reg-book-${sharedId}`, 'Regression Book', 'test'],
    })
    await query(
      `INSERT OR REPLACE INTO courses (id, slug, title, description, status) VALUES (?, ?, ?, ?, 'published')`,
      [sharedId, `reg-course-${sharedId}`, 'Regression Course', 'test'],
    )
    await addItem(key, 'book', sharedId, 1)
    await addItem(key, 'course', sharedId, 1)
    await removeProductItems(key, [{ productType: 'book', productId: sharedId }])
    const cart = await getCart(key)
    expect(cart.items.some((i) => i.productType === 'book' && i.productId === sharedId)).toBe(false)
    expect(cart.items.some((i) => i.productType === 'course' && i.productId === sharedId)).toBe(true)
  })

  it('an expired entitlement does not hide a valid course enrollment', async () => {
    const uid = `reg-expired-${Date.now()}`
    const courseId = 91000000 + Math.floor(Math.random() * 1000)
    await query(
      `INSERT INTO courses (id, slug, title, description, status) VALUES (?, ?, ?, ?, 'published')`,
      [courseId, `reg-course-${courseId}`, 'Regression Course', 'test'],
    )
    await query(
      `INSERT INTO enrollments (id, auth_user_id, course_id, status) VALUES (?, ?, ?, 'active')`,
      [`reg-enroll-${courseId}`, uid, String(courseId)],
    )
    await grantEntitlement({
      uid, entityType: 'course', entityId: courseId, source: 'manual',
      endsAt: new Date(Date.now() - 86400_000).toISOString(),
    })
    const decision = await canUserAccessResource(uid, 'course', courseId)
    expect(decision.allowed).toBe(true)
    expect(decision.reason).toBe('enrollment')
  })

  it('a paid book with no price row is not automatically free', async () => {
    const uid = `reg-paid-${Date.now()}`
    const bookId = 92000000 + Math.floor(Math.random() * 1000)
    await query(
      `INSERT INTO books (id, slug, title, description, access, status) VALUES (?, ?, ?, ?, 'purchase', 'published')`,
      [bookId, `reg-paid-${bookId}`, 'Paid Book', 'test'],
    )
    const decision = await canUserAccessResource(uid, 'book', bookId)
    expect(decision.allowed).toBe(false)
  })
})
