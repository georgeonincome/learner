import { NextRequest, NextResponse } from 'next/server'
import { requireAdminPermission } from '@/lib/admin-guard'
import { PERMISSIONS } from '@/lib/rbac'
import { listReports } from '@/lib/community'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const admin = await requireAdminPermission(PERMISSIONS.POSTS_MANAGE)
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const sp = req.nextUrl.searchParams
  const spaceId = sp.get('spaceId')
  const status = sp.get('status') ?? 'open'
  const reports = await listReports({ spaceId: spaceId ? Number(spaceId) : undefined, status })
  return NextResponse.json({ reports })
}