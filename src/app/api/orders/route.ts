import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/turso'
import { getSessionUser } from '@/lib/session'
import { hasPermission, PERMISSIONS } from '@/lib/rbac'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function paging(url: URL) {
  const page = Math.max(1, Math.min(100000, Math.floor(Number(url.searchParams.get('page')) || 1)))
  const pageSize = Math.max(1, Math.min(50, Math.floor(Number(url.searchParams.get('pageSize')) || 20)))
  return { page, pageSize, offset: (page - 1) * pageSize }
}

/** User-scoped orders. Admin principals may list all orders. */
export async function GET(req: NextRequest) {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'Authentication required', orders: [], total: 0 }, { status: 401 })
  // Use relational RBAC, not the legacy `users.role` column, so an admin
  // granted through `user_roles` can see all orders and a stale column cannot.
  const isAdmin = await hasPermission(user.uid, PERMISSIONS.ORDERS_VIEW)
  const url = new URL(req.url)
  const status = (url.searchParams.get('status') ?? '').trim()
  const { page, pageSize, offset } = paging(url)
  const where = `${isAdmin ? '' : 'auth_user_id = ?'}${status ? `${isAdmin ? '' : ' AND '}status = ?` : ''}`
  const args: (string | number)[] = [
    ...(!isAdmin ? [user.uid] : []),
    ...(status ? [status] : []),
  ]
  try {
    const countRows = await query<{ n: number }>(`SELECT COUNT(*) AS n FROM orders ${where ? `WHERE ${where}` : ''}`, args)
    const total = Number(countRows[0]?.n ?? 0)
    const orders = await query<{
      id: string; auth_user_id: string; flutterwave_tx_ref: string | null
      status: string; total: number; currency: string; created_at: string
      paid_at: string | null; entity_type: string | null; entity_id: number | null
    }>(
      `SELECT id, auth_user_id, flutterwave_tx_ref, status, total, currency, created_at, paid_at, entity_type, entity_id
         FROM orders ${where ? `WHERE ${where}` : ''} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...args, pageSize, offset],
    )
    return NextResponse.json({ orders, total, page, pageSize, pages: Math.ceil(total / pageSize) })
  } catch (err) {
    return NextResponse.json({
      orders: [], total: 0, page, pageSize, pages: 0,
      error: err instanceof Error ? err.message : 'Failed to load orders',
    }, { status: 500 })
  }
}
