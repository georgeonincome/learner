import { NextRequest, NextResponse } from 'next/server'
import { requireAdminPermission } from '@/lib/admin-guard'
import { PERMISSIONS, assignRole, removeRole, getRolesForUser, logAudit, hasPermission } from '@/lib/rbac'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ uid: string }> }) {
  const admin = await requireAdminPermission(PERMISSIONS.USERS_VIEW)
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { uid } = await params
  return NextResponse.json({ uid, roles: await getRolesForUser(uid) })
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ uid: string }> }) {
  const admin = await requireAdminPermission(PERMISSIONS.USERS_MANAGE)
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { uid } = await params
  try {
    const body = await req.json()
    const slug = String(body.role ?? '')
    if (!slug) return NextResponse.json({ error: 'role is required' }, { status: 400 })
    // Prevent privilege escalation: only role managers may grant super_admin,
    // and nobody may modify their own elevated roles through this endpoint.
    if (slug === 'super_admin' && !(await hasPermission(admin.uid, PERMISSIONS.ROLES_MANAGE))) {
      return NextResponse.json({ error: 'Only a role manager can grant super_admin' }, { status: 403 })
    }
    if (uid === admin.uid && (slug === 'super_admin' || slug === 'admin')) {
      return NextResponse.json({ error: 'You cannot modify your own elevated roles' }, { status: 403 })
    }
    if (body.remove) await removeRole(uid, slug)
    else await assignRole(uid, slug, admin.uid)
    await logAudit(admin.uid, body.remove ? 'user.role.remove' : 'user.role.assign', 'users', uid, { role: slug })
    return NextResponse.json({ ok: true, roles: await getRolesForUser(uid) })
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Failed' }, { status: 400 })
  }
}
