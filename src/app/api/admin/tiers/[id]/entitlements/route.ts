import { NextRequest, NextResponse } from 'next/server'
import { requireAdminPermission } from '@/lib/admin-guard'
import { PERMISSIONS, logAudit } from '@/lib/rbac'
import { query, getTursoClient } from '@/lib/turso'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Ctx = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, { params }: Ctx) {
  const admin = await requireAdminPermission(PERMISSIONS.MEMBERSHIPS_MANAGE)
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { id } = await params
  try {
    const rows = await query<any>('SELECT entity_type, entity_id FROM membership_tier_entitlements WHERE tier_id = ?', [id])
    return NextResponse.json({ items: rows })
  } catch {
    return NextResponse.json({ items: [] })
  }
}

export async function POST(req: NextRequest, { params }: Ctx) {
  const admin = await requireAdminPermission(PERMISSIONS.MEMBERSHIPS_MANAGE)
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { id } = await params
  const tierId = Number(id)
  try {
    const body = await req.json()
    const items = Array.isArray(body.items) ? body.items : []
    const c = getTursoClient()
    await c.execute({ sql: 'DELETE FROM membership_tier_entitlements WHERE tier_id = ?', args: [tierId] })
    for (const item of items) {
      await c.execute({
        sql: 'INSERT OR IGNORE INTO membership_tier_entitlements (tier_id, entity_type, entity_id) VALUES (?, ?, ?)',
        args: [tierId, String(item.entityType), Number(item.entityId)],
      })
    }
    await logAudit(admin.uid, 'tier.entitlements', 'membership_tiers', String(tierId), { items })
    return NextResponse.json({ ok: true, items })
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Failed' }, { status: 400 })
  }
}
