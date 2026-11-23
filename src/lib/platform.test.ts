import { describe, it, expect } from 'vitest'
import { getTursoClient } from '@/lib/turso'
import {
  listRoles, listPermissions, getUserPermissions, hasPermission, assignRole, removeRole, getRolesForUser,
} from '@/lib/rbac'
import { getDashboardStats, getRecentOrders } from '@/lib/analytics'
import {
  createNotification, listNotifications, unreadCount, markNotificationRead, listTemplates, notifyFromTemplate,
} from '@/lib/notifications'
import { grantEntitlement, revokeEntitlement, canUserAccessResource, listEntitlements } from '@/lib/entitlements'
import {
  saveReadingPreferences, getReadingPreferences, addBookmark, listBookmarks, saveNote, listNotes,
} from '@/lib/reading'

const uid = `test_user_${Date.now()}`

describe('RBAC — relational roles and permissions', () => {
  it('seeds the five system roles and granular permissions', async () => {
    const roles = await listRoles()
    const permissions = await listPermissions()
    expect(roles.map((r) => r.slug)).toEqual(expect.arrayContaining([
      'super_admin', 'admin', 'content_manager', 'instructor', 'student',
    ]))
    expect(permissions.map((p) => p.slug)).toContain('courses.manage')
    expect(permissions.length).toBeGreaterThan(10)
  })

  it('grants and revokes permissions on the backend', async () => {
    await assignRole(uid, 'admin', 'test')
    expect(await getRolesForUser(uid)).toContain('admin')
    const perms = await getUserPermissions(uid)
    expect(perms.has('courses.manage')).toBe(true)
    expect(await hasPermission(uid, 'courses.manage')).toBe(true)
    expect(await hasPermission(uid, 'roles.manage')).toBe(false)
    await removeRole(uid, 'admin')
    expect(await getRolesForUser(uid)).not.toContain('admin')
    expect(await hasPermission(uid, 'courses.manage')).toBe(false)
  })

  it('denies anonymous users', async () => {
    expect(await hasPermission(null, 'courses.manage')).toBe(false)
  })
})

describe('Analytics — figures come from the database', () => {
  it('counts real profile and order records', async () => {
    const before = await getDashboardStats()
    await getTursoClient().execute({
      sql: "INSERT OR REPLACE INTO profiles (auth_user_id, full_name, email, role) VALUES (?, ?, ?, 'student')",
      args: [uid, 'Test Student', 'test@example.com'],
    })
    await getTursoClient().execute({
      sql: "INSERT INTO orders (id, auth_user_id, status, total, currency) VALUES (?, ?, 'paid', 1234, 'usd')",
      args: [`test_order_${Date.now()}`, uid],
    })
    const after = await getDashboardStats()
    expect(after.users.total).toBeGreaterThanOrEqual(before.users.total + 1)
    expect(after.payments.revenueCents).toBeGreaterThanOrEqual(before.payments.revenueCents + 1234)
    expect((await getRecentOrders()).some((o) => o.auth_user_id === uid)).toBe(true)
  })
})

describe('Notifications — persisted inbox and templates', () => {
  it('creates, lists, counts and marks notifications read', async () => {
    const id = await createNotification(uid, { type: 'test', title: 'Hello', body: 'World' })
    expect(id).toBeTruthy()
    expect((await listNotifications(uid)).some((n) => n.id === id)).toBe(true)
    expect(await unreadCount(uid)).toBeGreaterThan(0)
    expect(await markNotificationRead(uid, id!)).toBe(true)
    expect((await listNotifications(uid, 50, true)).some((n) => n.id === id)).toBe(false)
  })

  it('renders seeded templates', async () => {
    expect((await listTemplates()).some((t) => t.slug === 'purchase')).toBe(true)
    await notifyFromTemplate('purchase', uid, { item: 'Test Book' })
    const items = await listNotifications(uid)
    expect(items.some((n) => n.title.includes('Test Book'))).toBe(true)
  })
})

describe('Entitlements — unified access decisions', () => {
  it('grants, honours and revokes access', async () => {
    const courseId = 987654321
    await getTursoClient().execute({
      sql: "INSERT OR REPLACE INTO prices (id, entity_type, entity_id, currency, price, price_type) VALUES (?, 'course', ?, 'USD', 99, 'ONE_TIME')",
      args: [courseId, courseId],
    })
    expect((await canUserAccessResource(uid, 'course', courseId)).allowed).toBe(false)
    const grant = await grantEntitlement({ uid, entityType: 'course', entityId: courseId, source: 'purchase' })
    expect(grant).toBeTruthy()
    expect((await canUserAccessResource(uid, 'course', courseId)).allowed).toBe(true)
    expect((await listEntitlements(uid, 'course', courseId)).length).toBeGreaterThan(0)
    await revokeEntitlement(uid, 'course', courseId, 'purchase')
    expect((await canUserAccessResource(uid, 'course', courseId)).allowed).toBe(false)
  })

  it('evaluates expiry and anonymous access', async () => {
    expect((await canUserAccessResource(null, 'book', 1)).reason).toBe('anonymous')
    const bookId = 987654322
    await getTursoClient().execute({
      sql: "INSERT OR REPLACE INTO prices (id, entity_type, entity_id, currency, price, price_type) VALUES (?, 'book', ?, 'USD', 50, 'ONE_TIME')",
      args: [bookId, bookId],
    })
    await grantEntitlement({ uid, entityType: 'book', entityId: bookId, source: 'promotion', endsAt: '2020-01-01T00:00:00Z' })
    const decision = await canUserAccessResource(uid, 'book', bookId)
    expect(decision.allowed).toBe(false)
    expect(decision.reason).toBe('expired')
  })
})

describe('Reading engine — persistent state', () => {
  it('saves preferences, bookmarks and notes per user', async () => {
    const prefs = await saveReadingPreferences(uid, { fontSize: 22, theme: 'dark' })
    expect(prefs.font_size).toBe(22)
    expect((await getReadingPreferences(uid)).theme).toBe('dark')

    const bookmark = await addBookmark(uid, 'book-1', 3, 120, 'Chapter 4')
    expect(bookmark).toBeTruthy()
    expect((await listBookmarks(uid, 'book-1')).some((b) => b.id === bookmark!.id)).toBe(true)

    const note = await saveNote(uid, 'book-1', 3, 'A useful idea')
    expect(note).toBeTruthy()
    expect((await listNotes(uid, 'book-1')).some((n) => n.content === 'A useful idea')).toBe(true)
  })
})
