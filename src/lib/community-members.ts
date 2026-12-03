import { randomUUID } from 'node:crypto'
import { getTursoClient, query } from '@/lib/turso'
import { hasEntityAccess } from '@/lib/access'

/**
 * DB-backed community membership service (Phase 3).
 *
 * All mutations are server-side, scoped to an authenticated uid supplied by
 * the caller (never by the client body), and fail closed. The single row per
 * (space_id, auth_user_id) is kept when a user leaves (`status='inactive'`) so
 * re-joining cannot create duplicates. Space member counts are kept in sync
 * with active membership rows in the same write batch.
 */

export type MemberRole = 'member' | 'moderator' | 'admin'
export type MemberStatus = 'active' | 'inactive'

export interface CommunityMember {
  id: string
  space_id: number
  auth_user_id: string
  role: MemberRole
  status: MemberStatus
  joined_at: string
}

export interface CommunityMemberRecord extends CommunityMember {
  email: string | null
  name: string
}

export interface MembershipStatus {
  joined: boolean
  status: MemberStatus | null
  role: MemberRole | null
  joinedAt: string | null
  /** Space admins manage the roster instead of leaving it. */
  canLeave: boolean
}

export interface JoinedSpace {
  membershipId: string
  id: number
  slug: string
  name: string
  tagline: string
  access: string
  memberCount: number
  role: MemberRole
  status: MemberStatus
  joinedAt: string
}

export interface JoinInfo {
  spaceId: number
  access: string
  membership: MembershipStatus
  entitlementRequired: boolean
  hasEntitlement: boolean
  canJoin: boolean
  reason: 'signed_out' | 'joined' | 'entitlement_required' | 'space_unavailable' | 'ready'
}

export type JoinResult =
  | { ok: true; member: CommunityMember; created: boolean }
  | { ok: false; code: 'invalid_user' | 'invalid_space' | 'space_not_found' | 'space_unavailable' | 'entitlement_required' | 'error'; message: string }

export type LeaveResult =
  | { ok: true; removed: boolean }
  | { ok: false; code: 'invalid_user' | 'invalid_space' | 'error'; message: string }

export type MemberMutationResult =
  | { ok: true; member: CommunityMember | null }
  | { ok: false; code: 'invalid_space' | 'invalid_member' | 'invalid_role' | 'invalid_status' | 'not_found' | 'error'; message: string }

const ROLES: MemberRole[] = ['member', 'moderator', 'admin']
const STATUSES: MemberStatus[] = ['active', 'inactive']

function parseSpaceId(spaceId: string | number): number | null {
  const id = typeof spaceId === 'number' ? spaceId : Number(spaceId)
  return Number.isSafeInteger(id) && id > 0 ? id : null
}

async function lookupSpace(spaceId: string | number) {
  const id = parseSpaceId(spaceId)
  if (id === null) return null
  const rows = await query<{ id: number; slug: string; access: string; status: string }>(
    'SELECT id, slug, access, status FROM community_spaces WHERE id = ? LIMIT 1', [id],
  )
  return rows[0] ?? null
}

/** Refresh the denormalised public member count from the membership table. */
async function syncMemberCount(spaceId: number) {
  await getTursoClient().execute({
    sql: `UPDATE community_spaces
             SET member_count = (SELECT COUNT(*) FROM community_members WHERE space_id = ? AND status = 'active')
           WHERE id = ?`,
    args: [spaceId, spaceId],
  })
}

export async function getMembership(uid: string | null | undefined, spaceId: string | number): Promise<CommunityMember | null> {
  const id = parseSpaceId(spaceId)
  if (!uid || id === null) return null
  try {
    const rows = await query<CommunityMember>(
      'SELECT id, space_id, auth_user_id, role, status, joined_at FROM community_members WHERE space_id = ? AND auth_user_id = ? LIMIT 1',
      [id, uid],
    )
    return rows[0] ?? null
  } catch {
    return null
  }
}

export async function getMembershipStatus(uid: string | null | undefined, spaceId: string | number): Promise<MembershipStatus> {
  const member = await getMembership(uid, spaceId)
  const active = member?.status === 'active'
  return {
    joined: active,
    status: member?.status ?? null,
    role: member?.role ?? null,
    joinedAt: member?.joined_at ?? null,
    canLeave: active && member?.role !== 'admin',
  }
}

export async function hasActiveMembership(uid: string | null | undefined, spaceId: string | number): Promise<boolean> {
  return (await getMembershipStatus(uid, spaceId)).joined
}

/**
 * Everything a join UI needs, computed server-side. Anonymous callers get a
 * signed_out reason; paid spaces without a live entitlement are gated.
 */
export async function getJoinInfo(uid: string | null | undefined, spaceId: string | number): Promise<JoinInfo | null> {
  const space = await lookupSpace(spaceId)
  if (!space) return null
  const membership = await getMembershipStatus(uid, space.id)
  const entitlementRequired = space.access !== 'free'
  let hasEntitlement = !entitlementRequired
  if (entitlementRequired && uid) {
    hasEntitlement = (await hasEntityAccess(uid, 'community', space.id)).allowed
  }
  let reason: JoinInfo['reason'] = 'ready'
  if (!uid) reason = 'signed_out'
  else if (space.status !== 'published') reason = 'space_unavailable'
  else if (membership.joined) reason = 'joined'
  else if (entitlementRequired && !hasEntitlement) reason = 'entitlement_required'
  return {
    spaceId: space.id,
    access: space.access,
    membership,
    entitlementRequired,
    hasEntitlement,
    canJoin: reason === 'ready',
    reason,
  }
}

/**
 * Join a space. Free spaces join directly. Paid/membership spaces require an
 * existing entitlement — joining never grants paid access. The optional
 * `skipEntitlementCheck` flag is for an explicit admin roster addition only.
 */
export async function joinSpace(
  uid: string | null | undefined,
  spaceId: string | number,
  opts: { skipEntitlementCheck?: boolean } = {},
): Promise<JoinResult> {
  if (!uid) return { ok: false, code: 'invalid_user', message: 'Sign in to join this group.' }
  const space = await lookupSpace(spaceId)
  if (!space) return { ok: false, code: 'space_not_found', message: 'Group not found.' }
  if (space.status !== 'published') return { ok: false, code: 'space_unavailable', message: 'This group is not open.' }
  if (space.access !== 'free' && !opts.skipEntitlementCheck) {
    const access = await hasEntityAccess(uid, 'community', space.id)
    if (!access.allowed) {
      return { ok: false, code: 'entitlement_required', message: 'This is a paid group. Purchase access before joining.' }
    }
  }

  try {
    const existing = await getMembership(uid, space.id)
    if (existing?.status === 'active') return { ok: true, member: existing, created: false }

    const id = existing?.id ?? randomUUID()
    await getTursoClient().batch([
      {
        sql: `INSERT INTO community_members (id, space_id, auth_user_id, role, status, joined_at)
              VALUES (?, ?, ?, 'member', 'active', CURRENT_TIMESTAMP)
              ON CONFLICT(space_id, auth_user_id) DO UPDATE SET status = 'active', joined_at = CURRENT_TIMESTAMP`,
        args: [id, space.id, uid],
      },
      {
        sql: `UPDATE community_spaces
                 SET member_count = (SELECT COUNT(*) FROM community_members WHERE space_id = ? AND status = 'active')
               WHERE id = ?`,
        args: [space.id, space.id],
      },
    ], 'write')
    const member = await getMembership(uid, space.id)
    if (!member) return { ok: false, code: 'error', message: 'Could not confirm membership.' }
    return { ok: true, member, created: !existing }
  } catch {
    return { ok: false, code: 'error', message: 'Could not join this group. Please try again.' }
  }
}

/** Leave a space (idempotent). Only the uid from the session can be removed. */
export async function leaveSpace(uid: string | null | undefined, spaceId: string | number): Promise<LeaveResult> {
  if (!uid) return { ok: false, code: 'invalid_user', message: 'Sign in first.' }
  const id = parseSpaceId(spaceId)
  if (id === null) return { ok: false, code: 'invalid_space', message: 'Invalid group.' }
  try {
    const member = await getMembership(uid, id)
    if (!member || member.status !== 'active') return { ok: true, removed: false }
    await getTursoClient().batch([
      { sql: "UPDATE community_members SET status = 'inactive' WHERE id = ?", args: [member.id] },
      {
        sql: `UPDATE community_spaces
                 SET member_count = (SELECT COUNT(*) FROM community_members WHERE space_id = ? AND status = 'active')
               WHERE id = ?`,
        args: [id, id],
      },
    ], 'write')
    return { ok: true, removed: true }
  } catch {
    return { ok: false, code: 'error', message: 'Could not leave this group. Please try again.' }
  }
}

/** Admin roster: all member records for a space, active and inactive. */
export async function listMemberRecords(spaceId: string | number): Promise<CommunityMemberRecord[] | null> {
  const id = parseSpaceId(spaceId)
  if (id === null) return null
  if (!(await lookupSpace(id))) return null
  try {
    const rows = await query<{
      id: string; space_id: number; auth_user_id: string; role: MemberRole; status: MemberStatus
      joined_at: string; email: string | null; full_name: string | null; display_name: string | null
    }>(
      `SELECT cm.id, cm.space_id, cm.auth_user_id, cm.role, cm.status, cm.joined_at,
              u.email, u.full_name, u.display_name
         FROM community_members cm
         LEFT JOIN users u ON u.id = cm.auth_user_id
        WHERE cm.space_id = ?
        ORDER BY cm.joined_at DESC`, [id],
    )
    return rows.map((r) => ({
      id: r.id, space_id: r.space_id, auth_user_id: r.auth_user_id,
      role: r.role, status: r.status, joined_at: r.joined_at,
      email: r.email, name: r.full_name || r.display_name || r.email || 'Learner',
    }))
  } catch {
    return []
  }
}

/** Spaces the signed-in user has actively joined (for dashboards). */
export async function listJoinedSpaces(uid: string | null | undefined): Promise<JoinedSpace[]> {
  if (!uid) return []
  try {
    const rows = await query<{
      membership_id: string; id: number; slug: string; name: string; tagline: string
      access: string; member_count: number; role: MemberRole; status: MemberStatus; joined_at: string
    }>(
      `SELECT cm.id AS membership_id, s.id, s.slug, s.name, s.tagline, s.access, s.member_count,
              cm.role, cm.status, cm.joined_at
         FROM community_members cm
         JOIN community_spaces s ON s.id = cm.space_id
        WHERE cm.auth_user_id = ? AND cm.status = 'active' AND s.status = 'published'
        ORDER BY cm.joined_at DESC`, [uid],
    )
    return rows.map((r) => ({
      membershipId: r.membership_id, id: r.id, slug: r.slug, name: r.name, tagline: r.tagline,
      access: r.access, memberCount: Number(r.member_count ?? 0), role: r.role, status: r.status,
      joinedAt: r.joined_at,
    }))
  } catch {
    return []
  }
}

/** Admin: change a member's status (deactivate / re-activate) and/or role. */
export async function updateMember(
  spaceId: string | number,
  targetUid: string,
  patch: { status?: MemberStatus; role?: MemberRole },
): Promise<MemberMutationResult> {
  const id = parseSpaceId(spaceId)
  if (id === null) return { ok: false, code: 'invalid_space', message: 'Invalid group.' }
  if (!targetUid) return { ok: false, code: 'invalid_member', message: 'Invalid member.' }
  if (patch.status && !STATUSES.includes(patch.status)) return { ok: false, code: 'invalid_status', message: 'Invalid status.' }
  if (patch.role && !ROLES.includes(patch.role)) return { ok: false, code: 'invalid_role', message: 'Invalid role.' }
  if (!patch.status && !patch.role) return { ok: false, code: 'invalid_status', message: 'Nothing to update.' }
  try {
    const existing = await getMembership(targetUid, id)
    if (!existing) return { ok: false, code: 'not_found', message: 'Member not found.' }
    const status = patch.status ?? existing.status
    const role = patch.role ?? existing.role
    await getTursoClient().batch([
      { sql: 'UPDATE community_members SET status = ?, role = ? WHERE id = ?', args: [status, role, existing.id] },
      {
        sql: `UPDATE community_spaces
                 SET member_count = (SELECT COUNT(*) FROM community_members WHERE space_id = ? AND status = 'active')
               WHERE id = ?`,
        args: [id, id],
      },
    ], 'write')
    return { ok: true, member: await getMembership(targetUid, id) }
  } catch {
    return { ok: false, code: 'error', message: 'Could not update member.' }
  }
}

export async function deactivateMember(spaceId: string | number, targetUid: string) {
  return updateMember(spaceId, targetUid, { status: 'inactive' })
}

export async function reactivateMember(spaceId: string | number, targetUid: string) {
  return updateMember(spaceId, targetUid, { status: 'active' })
}

/** Admin: remove a member record entirely. */
export async function removeMember(spaceId: string | number, targetUid: string): Promise<MemberMutationResult> {
  const id = parseSpaceId(spaceId)
  if (id === null) return { ok: false, code: 'invalid_space', message: 'Invalid group.' }
  if (!targetUid) return { ok: false, code: 'invalid_member', message: 'Invalid member.' }
  try {
    const existing = await getMembership(targetUid, id)
    if (!existing) return { ok: false, code: 'not_found', message: 'Member not found.' }
    await getTursoClient().batch([
      { sql: 'DELETE FROM community_members WHERE id = ?', args: [existing.id] },
      {
        sql: `UPDATE community_spaces
                 SET member_count = (SELECT COUNT(*) FROM community_members WHERE space_id = ? AND status = 'active')
               WHERE id = ?`,
        args: [id, id],
      },
    ], 'write')
    return { ok: true, member: null }
  } catch {
    return { ok: false, code: 'error', message: 'Could not remove member.' }
  }
}

/** Count active members (used by admin APIs and verification). */
export async function countActiveMembers(spaceId: string | number): Promise<number> {
  const id = parseSpaceId(spaceId)
  if (id === null) return 0
  try {
    const rows = await query<{ n: number }>(
      "SELECT COUNT(*) AS n FROM community_members WHERE space_id = ? AND status = 'active'", [id],
    )
    return Number(rows[0]?.n ?? 0)
  } catch {
    return 0
  }
}

/** True if the user is a moderator/admin of the space, or a platform admin. */
export async function isSpaceModerator(
  uid: string | null | undefined, spaceId: string | number,
): Promise<boolean> {
  if (!uid) return false
  const { isAdminActor } = await import('@/lib/rbac')
  if (await isAdminActor(uid)) return true
  const member = await getMembership(uid, spaceId)
  return !!member && member.status === 'active' && (member.role === 'moderator' || member.role === 'admin')
}
