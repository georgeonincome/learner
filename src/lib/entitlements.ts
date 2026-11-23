import { randomUUID } from 'node:crypto'
import { query, getTursoClient } from '@/lib/turso'

/**
 * Unified entitlement engine — the single source of truth for "can this user
 * access this resource?". It evaluates, in order:
 *   1. explicit entitlements (purchases, admin assignment, promotional grants)
 *   2. active course enrollments
 *   3. active membership tier entitlements
 *   4. free resources
 * All checks are server-side and fail closed.
 */

type SqlArg = string | number | bigint | Uint8Array | null

export type ResourceType = 'course' | 'book' | 'program' | 'product' | 'community' | 'lesson' | 'resource' | 'membership'

export interface AccessDecision {
  allowed: boolean
  reason: 'entitlement' | 'enrollment' | 'membership' | 'free' | 'expired' | 'anonymous' | 'denied'
  source?: string
  endsAt?: string
}

export type EntitlementSource = 'purchase' | 'assignment' | 'promotion' | 'membership' | 'enrollment' | 'manual'

export interface EntitlementRow {
  id: string
  auth_user_id: string
  entity_type: string
  entity_id: number
  source: string
  source_ref: string | null
  status: string
  starts_at: string
  ends_at: string | null
}

function isLive(row: { status?: string; starts_at?: string; ends_at?: string | null }): boolean {
  if (row.status && row.status !== 'active' && row.status !== 'paid') return false
  if (row.starts_at && new Date(row.starts_at).getTime() > Date.now()) return false
  if (row.ends_at && new Date(row.ends_at).getTime() <= Date.now()) return false
  return true
}

export async function listEntitlements(uid: string, entityType?: string, entityId?: number): Promise<EntitlementRow[]> {
  if (!uid) return []
  let sql = 'SELECT * FROM entitlements WHERE auth_user_id = ?'
  const args: SqlArg[] = [uid]
  if (entityType) { sql += ' AND entity_type = ?'; args.push(entityType) }
  if (entityId !== undefined) { sql += ' AND entity_id = ?'; args.push(entityId) }
  sql += ' ORDER BY created_at DESC'
  try {
    return await query<EntitlementRow>(sql, args)
  } catch {
    return []
  }
}

export async function grantEntitlement(input: {
  uid: string
  entityType: ResourceType
  entityId: number
  source: EntitlementSource
  sourceRef?: string
  startsAt?: string
  endsAt?: string | null
}): Promise<EntitlementRow | null> {
  if (!input.uid) return null
  const id = randomUUID()
  try {
    await getTursoClient().execute({
      sql: `INSERT INTO entitlements (id, auth_user_id, entity_type, entity_id, source, source_ref, status, starts_at, ends_at)
            VALUES (?, ?, ?, ?, ?, ?, 'active', ?, ?)
            ON CONFLICT(auth_user_id, entity_type, entity_id, source) DO UPDATE SET
              status = 'active', starts_at = excluded.starts_at, ends_at = excluded.ends_at`,
      args: [id, input.uid, input.entityType, input.entityId, input.source, input.sourceRef ?? null,
        input.startsAt ?? new Date().toISOString(), input.endsAt ?? null],
    })
    return (await listEntitlements(input.uid, input.entityType, input.entityId)).find((e) => e.id === id) ?? null
  } catch {
    return null
  }
}

export async function revokeEntitlement(uid: string, entityType: ResourceType, entityId: number, source?: EntitlementSource): Promise<void> {
  try {
    let sql = "UPDATE entitlements SET status = 'revoked' WHERE auth_user_id = ? AND entity_type = ? AND entity_id = ?"
    const args: SqlArg[] = [uid, entityType, entityId]
    if (source) { sql += ' AND source = ?'; args.push(source) }
    await getTursoClient().execute({ sql, args })
  } catch { /* ignore */ }
}

/** Materialise the entitlements implied by a user's active memberships. */
export async function syncMembershipEntitlements(uid: string): Promise<number> {
  let count = 0
  try {
    const memberships = await query<{ tier_id: number; ends_at: string }>(
      "SELECT tier_id, ends_at FROM memberships WHERE auth_user_id = ? AND status = 'active'", [uid],
    )
    for (const m of memberships) {
      if (!m.tier_id) continue
      const items = await query<{ entity_type: string; entity_id: number }>(
        'SELECT entity_type, entity_id FROM membership_tier_entitlements WHERE tier_id = ?', [m.tier_id],
      )
      for (const item of items) {
        const ok = await grantEntitlement({
          uid, entityType: item.entity_type as ResourceType, entityId: item.entity_id,
          source: 'membership', sourceRef: `tier:${m.tier_id}`, endsAt: m.ends_at,
        })
        if (ok) count++
      }
    }
  } catch { /* ignore */ }
  return count
}

/** Assign all entitlements for a membership tier to a subscriber. */
export async function assignTierEntitlements(uid: string, tierId: number, endsAt: string | null): Promise<number> {
  let count = 0
  try {
    const items = await query<{ entity_type: string; entity_id: number }>(
      'SELECT entity_type, entity_id FROM membership_tier_entitlements WHERE tier_id = ?', [tierId],
    )
    for (const item of items) {
      const ok = await grantEntitlement({
        uid, entityType: item.entity_type as ResourceType, entityId: item.entity_id,
        source: 'membership', sourceRef: `tier:${tierId}`, endsAt,
      })
      if (ok) count++
    }
  } catch { /* ignore */ }
  return count
}

/** The canonical access check. Use for books, courses, lessons and resources. */
export async function canUserAccessResource(
  uid: string | null | undefined,
  entityType: ResourceType,
  entityId: number | string,
): Promise<AccessDecision> {
  const id = Number(entityId)
  if (!uid || !Number.isFinite(id)) return { allowed: false, reason: 'anonymous' }

  try {
    // 1. explicit entitlements. An expired grant must not suppress other valid
    // sources (enrolment, purchase, membership, free) — remember it and decide
    // only after every source has been evaluated.
    const ents = await listEntitlements(uid, entityType, id)
    const live = ents.filter(isLive)
    if (live.length) return { allowed: true, reason: 'entitlement', source: live[0]?.source, endsAt: live[0]?.ends_at ?? undefined }
    const expiredGrant = ents.length > 0

    // 2. enrollment (courses/programs/lessons)
    if (entityType === 'course' || entityType === 'program' || entityType === 'lesson') {
      const rows = await query<{ status: string; course_id: string }>(
        'SELECT status, course_id FROM enrollments WHERE auth_user_id = ? AND course_id = ?', [uid, String(id)],
      )
      if (rows.some((r) => r.status === 'active' || r.status === 'paid')) return { allowed: true, reason: 'enrollment' }
    }

    // 3. purchase grants (legacy access_grants table). The table has no
    // `status` column — selecting one threw and denied every legacy grant.
    const grants = await query<{ id: string }>(
      'SELECT id FROM access_grants WHERE auth_user_id = ? AND entity_type = ? AND entity_id = ?',
      [uid, entityType, id],
    )
    if (grants.length) return { allowed: true, reason: 'entitlement', source: 'purchase' }

    // 4. active membership tier entitlement
    const tierGrants = await query<{ ends_at: string }>(
      `SELECT m.ends_at FROM memberships m
       JOIN membership_tier_entitlements e ON e.tier_id = m.tier_id
       WHERE m.auth_user_id = ? AND m.status = 'active' AND e.entity_type = ? AND e.entity_id = ?`,
      [uid, entityType, id],
    )
    if (tierGrants.some((g) => !g.ends_at || new Date(g.ends_at).getTime() > Date.now())) {
      return { allowed: true, reason: 'membership' }
    }

    // 5. free resource. A missing price row must NOT implicitly make a paid
    // entity free — that allowed paid books with a failed seed to be read by
    // anyone. The entity's own `access` rule is the authority when no price
    // record exists.
    const prices = await query<{ price: number; price_type: string }>(
      'SELECT price, price_type FROM prices WHERE entity_type = ? AND entity_id = ?', [entityType, id],
    )
    if (prices.length > 0 && prices.every((p) => Number(p.price) <= 0 || p.price_type === 'FREE')) return { allowed: true, reason: 'free' }
    if (prices.length === 0) {
      const table = entityType === 'book' ? 'books' : entityType === 'course' ? 'courses'
        : entityType === 'program' ? 'programs' : entityType === 'product' ? 'products' : null
      if (table) {
        const rows = await query<{ access: string }>(`SELECT access FROM ${table} WHERE id = ?`, [id])
        if (rows[0]?.access === 'free') return { allowed: true, reason: 'free' }
      }
    }
    if (expiredGrant) return { allowed: false, reason: 'expired' }
    return { allowed: false, reason: 'denied' }
  } catch {
    return { allowed: false, reason: 'denied' }
  }
}
