import { NextRequest, NextResponse } from 'next/server'
import { requireAdminPermission } from '@/lib/admin-guard'
import { PERMISSIONS, setRolePermissions, deleteRole, getRolePermissions, logAudit } from '@/lib/rbac'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const admin = await requireAdminPermission(PERMISSIONS.ROLES_MANAGE)
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { slug } = await params
  return NextResponse.json({ slug, permissions: await getRolePermissions(slug) })
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const admin = await requireAdminPermission(PERMISSIONS.ROLES_MANAGE)
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { slug } = await params
  try {
    const body = await req.json()
    const permissions = Array.isArray(body.permissions) ? body.permissions.map(String) : []
    await setRolePermissions(slug, permissions)
    await logAudit(admin.uid, 'role.permissions', 'roles', slug, { permissions })
    return NextResponse.json({ ok: true, permissions: await getRolePermissions(slug) })
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Failed' }, { status: 400 })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const admin = await requireAdminPermission(PERMISSIONS.ROLES_MANAGE)
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { slug } = await params
  try {
    await deleteRole(slug)
    await logAudit(admin.uid, 'role.delete', 'roles', slug, {})
    return NextResponse.json({ ok: true })
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Failed' }, { status: 400 })
  }
}
