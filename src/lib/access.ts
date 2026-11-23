import { query } from '@/lib/turso'
import { canUserAccessResource, type AccessDecision, type ResourceType } from '@/lib/entitlements'

/**
 * Backwards-compatible access facade. All decisions now flow through the
 * unified entitlement engine so books, courses, lessons and resources use one
 * consistent, server-side rule set.
 */
export type AccessEntityType = 'course' | 'book' | 'program' | 'product' | 'community' | 'membership' | 'lesson' | 'resource'

export interface AccessResult {
  allowed: boolean
  reason: AccessDecision['reason']
  membershipId?: string
}

/** Is the price free? (no prices at all, FREE price type, or amount 0). */
export async function isEntityFree(entityType: AccessEntityType, entityId: number): Promise<boolean> {
  try {
    const rows = await query<{ price: number; price_type: string }>(
      'SELECT price, price_type FROM prices WHERE entity_type = ? AND entity_id = ?',
      [entityType, entityId],
    )
    return rows.length === 0 || rows.every((p) => Number(p.price) <= 0 || p.price_type === 'FREE')
  } catch {
    return false
  }
}

export async function hasEntityAccess(
  uid: string | null | undefined,
  entityType: AccessEntityType,
  entityId: number | string,
): Promise<AccessResult> {
  const decision = await canUserAccessResource(uid, entityType as ResourceType, entityId)
  return { allowed: decision.allowed, reason: decision.reason }
}

/** Book-specific: an explicit book `access` rule overrides the generic check. */
export async function hasBookAccess(uid: string | null | undefined, book: { id: number; access?: string | null }) {
  const rule = (book.access || 'free').toLowerCase()
  if (rule === 'free') return { allowed: true, reason: 'free' as const }

  // Unified decision already accounts for purchases, assignments, promotions
  // and membership-tier entitlements (including expiry).
  const decision = await canUserAccessResource(uid, 'book', book.id)
  if (decision.allowed) return { allowed: true, reason: decision.reason as AccessResult['reason'] }
  return { allowed: false, reason: decision.reason === 'expired' ? 'expired' as const : 'denied' as const }
}
