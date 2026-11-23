import { NextRequest, NextResponse } from 'next/server'
import { requireAdminPermission } from '@/lib/admin-guard'
import { PERMISSIONS, logAudit } from '@/lib/rbac'
import { grantEntitlement, revokeEntitlement, listEntitlements, assignTierEntitlements, type EntitlementSource, type ResourceType } from '@/lib/entitlements'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const admin = await requireAdminPermission(PERMISSIONS.USERS_VIEW)
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const uid = new URL(req.url).searchParams.get('uid')
  if (!uid) return NextResponse.json({ error: 'uid required' }, { status: 400 })
  return NextResponse.json({ items: await listEntitlements(uid) })
}

export async function POST(req: NextRequest) {
  const admin = await requireAdminPermission(PERMISSIONS.USERS_MANAGE)
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  try {
    const body = await req.json()
    const uid = String(body.uid ?? '')
    if (!uid) return NextResponse.json({ error: 'uid required' }, { status: 400 })
    let granted: unknown = null
    if (body.tierId) {
      const count = await assignTierEntitlements(uid, Number(body.tierId), body.endsAt ? String(body.endsAt) : null)
      granted = { count }
    } else {
      granted = await grantEntitlement({
        uid, entityType: String(body.entityType) as ResourceType,
        entityId: Number(body.entityId), source: String(body.source ?? 'manual') as EntitlementSource,
        sourceRef: body.sourceRef ? String(body.sourceRef) : undefined,
        endsAt: body.endsAt ? String(body.endsAt) : null,
      })
    }
    await logAudit(admin.uid, 'entitlement.grant', 'entitlements', uid, body)
    return NextResponse.json({ ok: true, granted }, { status: 201 })
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Failed' }, { status: 400 })
  }
}

export async function DELETE(req: NextRequest) {
  const admin = await requireAdminPermission(PERMISSIONS.USERS_MANAGE)
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const url = new URL(req.url)
  const uid = url.searchParams.get('uid')
  const entityType = url.searchParams.get('entityType')
  const entityId = Number(url.searchParams.get('entityId'))
  if (!uid || !entityType || !Number.isFinite(entityId)) return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  await revokeEntitlement(uid, entityType as ResourceType, entityId)
  await logAudit(admin.uid, 'entitlement.revoke', 'entitlements', uid, { entityType, entityId })
  return NextResponse.json({ ok: true })
}
