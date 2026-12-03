import { query, getTursoClient } from '@/lib/turso'

/**
 * Central role-based access control service.
 *
 * Permissions are stored relationally (roles, permissions, role_permissions,
 * user_roles) and are enforced on the SERVER. Roles come exclusively from the
 * Turso `user_roles` table — there is no external identity provider claim.
 * All lookups fail closed: database errors resolve to no permissions.
 */

export const PERMISSIONS = {
  PLATFORM_MANAGE: 'platform.manage',
  USERS_VIEW: 'users.view',
  USERS_MANAGE: 'users.manage',
  ROLES_MANAGE: 'roles.manage',
  COURSES_VIEW: 'courses.view',
  COURSES_MANAGE: 'courses.manage',
  LESSONS_MANAGE: 'lessons.manage',
  BOOKS_VIEW: 'books.view',
  BOOKS_MANAGE: 'books.manage',
  POSTS_MANAGE: 'posts.manage',
  MEDIA_MANAGE: 'media.manage',
  MEMBERSHIPS_MANAGE: 'memberships.manage',
  ORDERS_VIEW: 'orders.view',
  ORDERS_MANAGE: 'orders.manage',
  NOTIFICATIONS_MANAGE: 'notifications.manage',
  ANALYTICS_VIEW: 'analytics.view',
  SETTINGS_MANAGE: 'settings.manage',
  AUDIT_VIEW: 'audit.view',
  SUPPORT_MANAGE: 'support.manage',
  LEADS_VIEW: 'leads.view',
  LEADS_MANAGE: 'leads.manage',
} as const

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS]

export interface RoleRow {
  id: number
  slug: string
  name: string
  description: string
  is_system: number
}

export interface PermissionRow {
  id: number
  slug: string
  description: string
}

/** Roles assigned to a user in Turso. */
export async function getUserRoleSlugs(uid: string, _claimRole?: string): Promise<string[]> {
  const slugs = new Set<string>()
  try {
    const rows = await query<{ slug: string }>(
      `SELECT r.slug FROM user_roles ur JOIN roles r ON r.id = ur.role_id
       WHERE ur.auth_user_id = ?`,
      [uid],
    )
    for (const row of rows) slugs.add(row.slug)
  } catch {
    // fail closed
  }
  return [...slugs]
}

/** Flattened permission slug set for a user. */
export async function getUserPermissions(uid: string, claimRole?: string): Promise<Set<string>> {
  const perms = new Set<string>()
  const roles = await getUserRoleSlugs(uid, claimRole)
  if (!roles.length) return perms
  try {
    const placeholders = roles.map(() => '?').join(',')
    const rows = await query<{ slug: string }>(
      `SELECT DISTINCT p.slug FROM role_permissions rp
       JOIN permissions p ON p.id = rp.permission_id
       JOIN roles r ON r.id = rp.role_id
       WHERE r.slug IN (${placeholders})`,
      roles,
    )
    for (const row of rows) perms.add(row.slug)
  } catch {
    // fail closed
  }
  return perms
}

/** Single permission check. Use on every sensitive server-side operation. */
export async function hasPermission(uid: string | null | undefined, permission: Permission | string, claimRole?: string): Promise<boolean> {
  if (!uid) return false
  const perms = await getUserPermissions(uid, claimRole)
  return perms.has(permission) || perms.has(PERMISSIONS.PLATFORM_MANAGE)
}

/** Convenience: is this user an administrator-level actor? */
export async function isAdminActor(uid: string | null | undefined, claimRole?: string): Promise<boolean> {
  if (!uid) return false
  const roles = await getUserRoleSlugs(uid, claimRole)
  return roles.some((r) => r === 'super_admin' || r === 'admin')
}

// ----------------------------- Role management -----------------------------

export async function listRoles(): Promise<RoleRow[]> {
  try {
    return await query<RoleRow>('SELECT id, slug, name, description, is_system FROM roles ORDER BY id')
  } catch {
    return []
  }
}

export async function listPermissions(): Promise<PermissionRow[]> {
  try {
    return await query<PermissionRow>('SELECT id, slug, description FROM permissions ORDER BY slug')
  } catch {
    return []
  }
}

export async function getRolePermissions(slug: string): Promise<string[]> {
  try {
    const rows = await query<{ slug: string }>(
      `SELECT p.slug FROM role_permissions rp
       JOIN permissions p ON p.id = rp.permission_id
       JOIN roles r ON r.id = rp.role_id WHERE r.slug = ? ORDER BY p.slug`,
      [slug],
    )
    return rows.map((r) => r.slug)
  } catch {
    return []
  }
}

export async function createRole(input: { slug: string; name: string; description?: string; permissions?: string[] }): Promise<RoleRow> {
  if (!/^[a-z0-9_-]{2,48}$/.test(input.slug)) throw new Error('Invalid role slug')
  if (!input.name?.trim()) throw new Error('Name is required')
  const c = getTursoClient()
  await c.execute({
    sql: 'INSERT INTO roles (slug, name, description, is_system) VALUES (?, ?, ?, 0)',
    args: [input.slug, input.name.trim(), input.description ?? ''],
  })
  const roles = await listRoles()
  const role = roles.find((r) => r.slug === input.slug)
  if (!role) throw new Error('Could not create role')
  if (input.permissions?.length) await setRolePermissions(input.slug, input.permissions)
  return role
}

export async function setRolePermissions(slug: string, permissions: string[]): Promise<void> {
  const c = getTursoClient()
  const roles = await listRoles()
  const role = roles.find((r) => r.slug === slug)
  if (!role) throw new Error('Role not found')
  await c.execute({ sql: 'DELETE FROM role_permissions WHERE role_id = ?', args: [role.id] })
  for (const p of permissions) {
    await c.execute({
      sql: 'INSERT OR IGNORE INTO role_permissions (role_id, permission_id) SELECT ?, id FROM permissions WHERE slug = ?',
      args: [role.id, p],
    })
  }
}

export async function deleteRole(slug: string): Promise<void> {
  const roles = await listRoles()
  const role = roles.find((r) => r.slug === slug)
  if (!role) return
  if (role.is_system) throw new Error('System roles cannot be deleted')
  await getTursoClient().execute({ sql: 'DELETE FROM roles WHERE id = ?', args: [role.id] })
}

export async function assignRole(uid: string, slug: string, grantedBy?: string): Promise<void> {
  const roles = await listRoles()
  const role = roles.find((r) => r.slug === slug)
  if (!role) throw new Error('Role not found')
  await getTursoClient().execute({
    sql: 'INSERT OR IGNORE INTO user_roles (auth_user_id, role_id, granted_by) VALUES (?, ?, ?)',
    args: [uid, role.id, grantedBy ?? null],
  })
}

export async function removeRole(uid: string, slug: string): Promise<void> {
  const roles = await listRoles()
  const role = roles.find((r) => r.slug === slug)
  if (!role) return
  await getTursoClient().execute({
    sql: 'DELETE FROM user_roles WHERE auth_user_id = ? AND role_id = ?',
    args: [uid, role.id],
  })
}

export async function getRolesForUser(uid: string): Promise<string[]> {
  try {
    const rows = await query<{ slug: string }>(
      `SELECT r.slug FROM user_roles ur JOIN roles r ON r.id = ur.role_id WHERE ur.auth_user_id = ? ORDER BY r.id`,
      [uid],
    )
    return rows.map((r) => r.slug)
  } catch {
    return []
  }
}

export async function logAudit(actor: string, action: string, entityType: string, entityId: string | number, diff: unknown = {}, ip?: string): Promise<void> {
  try {
    await getTursoClient().execute({
      sql: 'INSERT INTO audit_log (actor, action, entity_type, entity_id, diff, ip) VALUES (?, ?, ?, ?, ?, ?)',
      args: [actor, action, entityType, String(entityId), JSON.stringify(diff ?? {}), ip ?? null],
    })
  } catch {
    // audit logging must not break the primary operation
  }
}
