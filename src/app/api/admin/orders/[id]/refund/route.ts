import { NextResponse } from 'next/server'
import { requireAdminPermission } from '@/lib/admin-guard'
import { PERMISSIONS, logAudit } from '@/lib/rbac'
import { refundOrder } from '@/lib/commerce'
import { rateLimit } from '@/lib/rate-limit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** Administrator refund: reverses entitlements and calls the gateway refund API. */
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdminPermission(PERMISSIONS.ORDERS_MANAGE)
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const limit = rateLimit(`refund:${admin.uid}`, { limit: 10, windowMs: 60_000 })
  if (!limit.allowed) return NextResponse.json({ error: 'Too many attempts' }, { status: 429 })
  const { id } = await params
  try {
    await refundOrder(id)
    await logAudit(admin.uid, 'order.refund.manual', 'orders', id, {})
    return NextResponse.json({ ok: true })
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Refund failed' }, { status: 400 })
  }
}
