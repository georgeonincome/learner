import { NextRequest, NextResponse } from 'next/server'
import { requireAdminPermission } from '@/lib/admin-guard'
import { PERMISSIONS } from '@/lib/rbac'
import { toPublicUser } from '@/lib/auth'
import type { UserRow } from '@/lib/auth'
import { query } from '@/lib/turso'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** Parse bounded 1-based pagination params (pageSize capped at 50). */
function paging(url: URL) {
  const page = Math.max(1, Math.min(100000, Math.floor(Number(url.searchParams.get('page')) || 1)))
  const pageSize = Math.max(1, Math.min(50, Math.floor(Number(url.searchParams.get('pageSize')) || 20)))
  return { page, pageSize, offset: (page - 1) * pageSize }
}

/** Administrator user directory from the Turso `users` table. */
export async function GET(req: NextRequest) {
  const admin = await requireAdminPermission(PERMISSIONS.USERS_VIEW)
  if (!admin) return NextResponse.json({ error: 'Forbidden', users: [], total: 0 }, { status: 403 })
  const url = new URL(req.url)
  const search = (url.searchParams.get('search') ?? '').trim()
  const { page, pageSize, offset } = paging(url)
  const where = search ? 'WHERE email LIKE ? OR full_name LIKE ? OR id LIKE ?' : ''
  const like = `%${search}%`
  const args: (string | number)[] = search ? [like, like, like] : []
  try {
    const countRows = await query<{ n: number }>(`SELECT COUNT(*) AS n FROM users ${where}`, args)
    const total = Number(countRows[0]?.n ?? 0)
    const rows = await query<UserRow>(
      `SELECT * FROM users ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...args, pageSize, offset],
    )
    const users = rows.map((u) => ({
      ...toPublicUser(u),
      id: u.id,
      full_name: u.full_name,
      display_name: u.display_name,
      phone: u.phone,
      created_at: u.created_at,
    }))
    return NextResponse.json({ users, total, page, pageSize, pages: Math.ceil(total / pageSize) })
  } catch (err) {
    return NextResponse.json({
      users: [], total: 0, page, pageSize, pages: 0,
      error: err instanceof Error ? err.message : 'Failed to load users',
    }, { status: 500 })
  }
}
