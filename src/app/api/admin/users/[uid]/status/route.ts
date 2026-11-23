import { NextRequest, NextResponse } from 'next/server'
import { requireAdminPermission } from '@/lib/admin-guard'
import { PERMISSIONS, logAudit } from '@/lib/rbac'
import { setAccountStatus, getUserById } from '@/lib/auth'
import { getTursoClient } from '@/lib/turso'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const ALLOWED = new Set(['active', 'suspended', 'deleted'])

export async function POST(req: NextRequest, { params }: { params: Promise<{ uid: string }> }) {
  const admin = await requireAdminPermission(PERMISSIONS.USERS_MANAGE)
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { uid } = await params
  const body = await req.json().catch(() => ({}))
  const status = String(body.status ?? '')
  if (!ALLOWED.has(status)) return NextResponse.json({ error: 'Invalid status' }, { status: 400 })
  try {
    await setAccountStatus(uid, status as 'active' | 'suspended' | 'deleted')
    if (status === 'deleted') {
      await getTursoClient().execute({ sql: "UPDATE entitlements SET status = 'revoked' WHERE auth_user_id = ?", args: [uid] })
      if (body.purge === true) {
        await getTursoClient().execute({ sql: 'DELETE FROM users WHERE id = ?', args: [uid] })
      }
    }
    await logAudit(admin.uid, `user.${status}`, 'users', uid, { status, purge: body.purge === true })
    return NextResponse.json({ ok: true, uid, status })
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Failed' }, { status: 500 })
  }
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ uid: string }> }) {
  const admin = await requireAdminPermission(PERMISSIONS.USERS_VIEW)
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { uid } = await params
  const user = await getUserById(uid)
  return NextResponse.json({ account: user ? { id: user.id, account_status: user.account_status, role: user.role, created_at: user.created_at } : null })
}
