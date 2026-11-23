import { NextRequest, NextResponse } from 'next/server'
import { requireAdminPermission, getAdminIdentity } from '@/lib/admin-guard'
import { PERMISSIONS, listRoles, listPermissions, createRole, logAudit } from '@/lib/rbac'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET() {
  const admin = await getAdminIdentity()
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const [roles, permissions] = await Promise.all([listRoles(), listPermissions()])
  return NextResponse.json({ roles, permissions })
}

export async function POST(req: NextRequest) {
  const admin = await requireAdminPermission(PERMISSIONS.ROLES_MANAGE)
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  try {
    const body = await req.json()
    const role = await createRole(body)
    await logAudit(admin.uid, 'role.create', 'roles', role.slug, body)
    return NextResponse.json({ role }, { status: 201 })
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Failed' }, { status: 400 })
  }
}
