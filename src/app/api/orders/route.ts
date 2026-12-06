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
  const q = (url.searchParams.get('q') ?? '').trim()
  const { page, pageSize, offset } = paging(url)
  const where: string[] = []
  const args: (string | number)[] = []
  if (!isAdmin) where.push('o.auth_user_id = ?'), args.push(user.uid)
  if (status) { where.push('o.status = ?'); args.push(status) }
  if (q && isAdmin) {
    where.push('(u.email LIKE ? OR u.full_name LIKE ? OR o.id LIKE ?)')
    args.push(`%${q}%`, `%${q}%`, `%${q}%`)
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : ''
  try {
    const countRows = await query<{ n: number }>(
      `SELECT COUNT(*) AS n FROM orders o LEFT JOIN users u ON u.id = o.auth_user_id ${whereSql}`, args)
    const total = Number(countRows[0]?.n ?? 0)
    const orders = await query<{
      id: string; auth_user_id: string; user_email: string | null; user_name: string | null
      flutterwave_tx_ref: string | null
      status: string; total: number; currency: string; created_at: string
      paid_at: string | null; entity_type: string | null; entity_id: number | null
    }>(
      `SELECT o.id, o.auth_user_id, u.email AS user_email, u.full_name AS user_name,
              o.flutterwave_tx_ref, o.status, o.total, o.currency, o.created_at, o.paid_at, o.entity_type, o.entity_id
         FROM orders o LEFT JOIN users u ON u.id = o.auth_user_id
         ${whereSql} ORDER BY o.created_at DESC LIMIT ? OFFSET ?`,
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
