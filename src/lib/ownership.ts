import { query } from '@/lib/turso'
import type { ResourceType } from '@/lib/entitlements'

/**
 * Ownership (an actual entitlement / enrolment / purchase grant / membership),
 * deliberately distinct from "free to access". A free product is open to
 * anyone, but only an owned product should hide purchase/claim actions and
 * offer a dashboard link instead.
 *
 * Used by the course-detail page and every checkout/enrol/claim endpoint so a
 * learner can never be charged, enrolled or added to cart twice.
 */
export type OwnershipSource = 'entitlement' | 'enrollment' | 'purchase' | 'membership' | 'assignment' | 'promotion' | 'manual'

export interface Ownership {
  owned: boolean
  source?: OwnershipSource
}

export async function getProductOwnership(
  uid: string | null | undefined,
  entityType: ResourceType,
  entityId: number | string,
): Promise<Ownership> {
  if (!uid) return { owned: false }
  const id = Number(entityId)
  if (!Number.isFinite(id)) return { owned: false }

  try {
    // 1. Explicit, live entitlement. Normalize both sides with datetime():
    // starts_at is written as JS ISO ('...T...Z') while CURRENT_TIMESTAMP is
    // 'YYYY-MM-DD HH:MM:SS', so a raw text compare is unreliable.
    const ents = await query<{ source: string }>(
      `SELECT source FROM entitlements
        WHERE auth_user_id = ? AND entity_type = ? AND entity_id = ?
          AND status IN ('active', 'paid')
          AND (starts_at IS NULL OR datetime(starts_at) <= datetime('now'))
          AND (ends_at IS NULL OR datetime(ends_at) > datetime('now'))
        LIMIT 1`,
      [uid, entityType, id],
    )
    if (ents[0]) return { owned: true, source: ents[0]!.source as OwnershipSource }

    // 2. Active enrolment (courses / programs / lessons).
    if (entityType === 'course' || entityType === 'program' || entityType === 'lesson') {
      const rows = await query<{ id: string }>(
        `SELECT id FROM enrollments
          WHERE auth_user_id = ? AND course_id = ? AND status IN ('active', 'paid') LIMIT 1`,
        [uid, String(id)],
      )
      if (rows[0]) return { owned: true, source: 'enrollment' }
    }

    // 3. Legacy purchase grants (books / products / courses).
    const grants = await query<{ id: string }>(
      `SELECT id FROM access_grants
        WHERE auth_user_id = ? AND entity_type = ? AND entity_id = ? LIMIT 1`,
      [uid, entityType, id],
    )
    if (grants[0]) return { owned: true, source: 'purchase' }

    // 4. Active membership tier entitlement.
    const memberships = await query<{ id: string }>(
      `SELECT m.id FROM memberships m
        JOIN membership_tier_entitlements e ON e.tier_id = m.tier_id
        WHERE m.auth_user_id = ? AND m.status = 'active'
          AND e.entity_type = ? AND e.entity_id = ?
          AND (m.ends_at IS NULL OR datetime(m.ends_at) > datetime('now'))
        LIMIT 1`,
      [uid, entityType, id],
    )
    if (memberships[0]) return { owned: true, source: 'membership' }
  } catch {
    // Fail closed: an ownership lookup problem must not grant or block access
    // incorrectly. Other checks downstream still apply.
  }
  return { owned: false }
}

/** Dashboard destination for an owned entity. */
export function dashboardHref(entityType: ResourceType): string {
  // `/student/books` was a captured route that had no index page in this app;
  // the real library lives at `/dashboard/library`.
  return entityType === 'book' ? '/dashboard/library' : '/dashboard/courses'
}

/** Bulk ownership lookup for catalog grids: one query per source instead of
 *  one per card, so the page can proactively hide purchase actions. */
export async function listOwnedIds(
  uid: string | null | undefined,
  entityType: ResourceType,
  ids: number[],
): Promise<number[]> {
  if (!uid || !ids.length) return []
  const placeholders = ids.map(() => '?').join(',')
  const owned = new Set<number>()
  try {
    const args: any[] = [uid, entityType, ...ids]
    const ents = await query<{ entity_id: number }>(
      `SELECT entity_id FROM entitlements WHERE auth_user_id=? AND entity_type=? AND entity_id IN (${placeholders})
        AND status IN ('active','paid')
        AND (starts_at IS NULL OR datetime(starts_at)<=datetime('now'))
        AND (ends_at IS NULL OR datetime(ends_at)>datetime('now'))`, args)
    ents.forEach((r) => owned.add(Number(r.entity_id)))
    if (entityType === 'course' || entityType === 'program') {
      const strIds = ids.map(String)
      const enr = await query<{ course_id: string }>(
        `SELECT course_id FROM enrollments WHERE auth_user_id=? AND status IN ('active','paid') AND course_id IN (${strIds.map(() => '?').join(',')})`,
        [uid, ...strIds])
      enr.forEach((r) => owned.add(Number(r.course_id)))
    }
    const grants = await query<{ entity_id: number }>(
      `SELECT entity_id FROM access_grants WHERE auth_user_id=? AND entity_type=? AND entity_id IN (${placeholders})`, args)
    grants.forEach((r) => owned.add(Number(r.entity_id)))
  } catch { /* fail closed */ }
  return [...owned]
}
