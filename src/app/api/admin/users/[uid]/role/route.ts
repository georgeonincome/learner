import { NextRequest, NextResponse } from 'next/server'
import { requireAdminPermission } from '@/lib/admin-guard'
import { PERMISSIONS, logAudit, hasPermission } from '@/lib/rbac'
import { setUserRole } from '@/lib/auth'
import { z } from 'zod'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const schema = z.object({ role: z.enum(['student', 'instructor', 'content_manager', 'admin', 'super_admin']) })

export async function POST(req: NextRequest, { params }: { params: Promise<{ uid: string }> }) {
  const admin = await requireAdminPermission(PERMISSIONS.USERS_MANAGE)
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { uid } = await params
  const parsed = schema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Invalid role' }, { status: 400 })
  // Only roles.manage holders may grant elevated roles. A plain `admin` with
  // users.manage must not be able to promote itself to super_admin.
  const elevated = ['admin', 'super_admin']
  if (elevated.includes(parsed.data.role) && !(await hasPermission(admin.uid, PERMISSIONS.ROLES_MANAGE))) {
    return NextResponse.json({ error: 'Only a role manager can grant elevated roles' }, { status: 403 })
  }
  if (uid === admin.uid) {
    return NextResponse.json({ error: 'You cannot change your own role' }, { status: 403 })
  }
  try {
    await setUserRole(uid, parsed.data.role)
    await logAudit(admin.uid, 'role.set', 'user', uid, { role: parsed.data.role })
    return NextResponse.json({ ok: true, uid, role: parsed.data.role })
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Failed' }, { status: 500 })
  }
}
