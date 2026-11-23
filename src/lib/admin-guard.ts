import { getSessionUser } from '@/lib/session'
import { getUserRoleSlugs, getUserPermissions, isAdminActor, PERMISSIONS, type Permission } from '@/lib/rbac'

export interface AdminIdentity {
  uid: string
  role: string
  roles: string[]
  permissions: Set<string>
  demo: boolean
}

/**
 * Server-side admin guard. Fail-closed: a verified Turso session with an
 * admin-level relational role is REQUIRED. Returns the full permission set so
 * route handlers can apply granular checks.
 */
export async function getAdminIdentity(): Promise<AdminIdentity | null> {
  const session = await getSessionUser()
  if (!session) return null
  const roles = await getUserRoleSlugs(session.uid)
  const admin = await isAdminActor(session.uid)
  if (!admin && !roles.includes('content_manager') && !roles.includes('instructor')) return null
  const permissions = await getUserPermissions(session.uid)
  return {
    uid: session.uid,
    role: roles.find((r) => r === 'super_admin' || r === 'admin') ?? roles[0] ?? session.role,
    roles,
    permissions,
    demo: false,
  }
}

/** Map a CMS entity name to the permission required to mutate it. */
export function permissionForEntity(entity: string): Permission {
  const map: Record<string, Permission> = {
    courses: PERMISSIONS.COURSES_MANAGE,
    chapters: PERMISSIONS.LESSONS_MANAGE,
    lessons: PERMISSIONS.LESSONS_MANAGE,
    books: PERMISSIONS.BOOKS_MANAGE,
    programs: PERMISSIONS.COURSES_MANAGE,
    blog_posts: PERMISSIONS.POSTS_MANAGE,
    blog_categories: PERMISSIONS.POSTS_MANAGE,
    pages: PERMISSIONS.POSTS_MANAGE,
    testimonials: PERMISSIONS.POSTS_MANAGE,
    faqs: PERMISSIONS.POSTS_MANAGE,
    membership_tiers: PERMISSIONS.MEMBERSHIPS_MANAGE,
    products: PERMISSIONS.BOOKS_MANAGE,
    community_spaces: PERMISSIONS.POSTS_MANAGE,
    webinars: PERMISSIONS.POSTS_MANAGE,
    appointment_services: PERMISSIONS.POSTS_MANAGE,
    lead_magnets: PERMISSIONS.POSTS_MANAGE,
    navigation_items: PERMISSIONS.SETTINGS_MANAGE,
  }
  return map[entity] ?? PERMISSIONS.PLATFORM_MANAGE
}

/** Guard a handler with a single permission. Returns null when unauthorized. */
export async function requireAdminPermission(permission: Permission | string): Promise<AdminIdentity | null> {
  const admin = await getAdminIdentity()
  if (!admin) return null
  if (admin.permissions.has('platform.manage') || admin.permissions.has(permission)) return admin
  return null
}
