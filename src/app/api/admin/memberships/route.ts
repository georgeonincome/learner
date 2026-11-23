import { NextRequest, NextResponse } from 'next/server'
import { query, getTursoClient } from '@/lib/turso'
import { requireAdminPermission } from '@/lib/admin-guard'
import { PERMISSIONS, logAudit } from '@/lib/rbac'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function paging(url: URL) {
  const page = Math.max(1, Math.min(100000, Math.floor(Number(url.searchParams.get('page')) || 1)))
  const pageSize = Math.max(1, Math.min(50, Math.floor(Number(url.searchParams.get('pageSize')) || 20)))
  return { page, pageSize, offset: (page - 1) * pageSize }
}

/** All subscribers (the user-scoped /api/memberships intentionally lists only
 * the signed-in learner's memberships, so the admin panel needs its own view). */
export async function GET(req: NextRequest) {
  const admin = await requireAdminPermission(PERMISSIONS.MEMBERSHIPS_MANAGE)
  if (!admin) return NextResponse.json({ error: 'Forbidden', memberships: [], total: 0 }, { status: 403 })
  const url = new URL(req.url)
  const status = url.searchParams.get('status')
  const { page, pageSize, offset } = paging(url)
  const where = status ? 'WHERE m.status = ?' : ''
  const args: (string | number)[] = status ? [status] : []
  try {
    const countRows = await query<{ n: number }>(
      `SELECT COUNT(*) AS n FROM memberships m ${where}`, args,
    )
    const total = Number(countRows[0]?.n ?? 0)
    const rows = await query<any>(
      `SELECT m.id, m.auth_user_id, m.tier, m.tier_id, m.status, m.starts_at, m.ends_at, m.auto_renew,
              u.email, u.full_name
         FROM memberships m LEFT JOIN users u ON u.id = m.auth_user_id
         ${where}
        ORDER BY m.starts_at DESC LIMIT ? OFFSET ?`,
      [...args, pageSize, offset],
    )
    return NextResponse.json({ memberships: rows, total, page, pageSize, pages: Math.ceil(total / pageSize) })
  } catch (err) {
    return NextResponse.json({
      memberships: [], total: 0, page, pageSize, pages: 0,
      error: err instanceof Error ? err.message : 'Failed to load memberships',
    }, { status: 500 })
  }
}

/** Renew or cancel a subscriber without editing the database directly. */
export async function PATCH(req: NextRequest) {
  const admin = await requireAdminPermission(PERMISSIONS.MEMBERSHIPS_MANAGE)
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const body = await req.json().catch(() => ({}))
  const id = String(body.id ?? '')
  const action = String(body.action ?? '')
  if (!id || !['cancel', 'renew', 'activate'].includes(action)) {
    return NextResponse.json({ error: 'id and a valid action are required' }, { status: 400 })
  }
  if (action === 'cancel') {
    await getTursoClient().execute({
      sql: `UPDATE memberships SET status = 'cancelled', auto_renew = 0 WHERE id = ?`, args: [id],
    })
  } else if (action === 'renew') {
    const rows = await query<{ tier_id: number }>('SELECT tier_id FROM memberships WHERE id = ? LIMIT 1', [id])
    const tierId = rows[0]?.tier_id
    const tiers = tierId
      ? await query<{ interval: string }>('SELECT interval FROM membership_tiers WHERE id = ? LIMIT 1', [tierId])
      : []
    const days = tiers[0]?.interval === 'year' ? 365 : tiers[0]?.interval === 'one_time' ? 36500 : 30
    await getTursoClient().execute({
      sql: `UPDATE memberships SET status = 'active', auto_renew = 1,
            ends_at = datetime('now', '+' || ? || ' days') WHERE id = ?`,
      args: [days, id],
    })
  } else {
    await getTursoClient().execute({ sql: `UPDATE memberships SET status = 'active' WHERE id = ?`, args: [id] })
  }
  await logAudit(admin.uid, `membership.${action}`, 'memberships', id, {})
  return NextResponse.json({ ok: true })
}
