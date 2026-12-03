import { NextResponse } from 'next/server'
import { z } from 'zod'
import { requireAdminPermission } from '@/lib/admin-guard'
import { PERMISSIONS, logAudit } from '@/lib/rbac'
import { resolveReport } from '@/lib/community'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Ctx = { params: Promise<{ id: string }> }

const bodySchema = z.object({ action: z.enum(['removed', 'kept']) })

export async function POST(req: Request, { params }: Ctx) {
  const admin = await requireAdminPermission(PERMISSIONS.POSTS_MANAGE)
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { id } = await params
  const parsed = bodySchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'action must be removed or kept' }, { status: 400 })
  const ok = await resolveReport(id, parsed.data.action, admin.uid)
  if (!ok) return NextResponse.json({ error: 'Report not found' }, { status: 404 })
  await logAudit(admin.uid, 'community.report.resolve', 'community_reports', id, { action: parsed.data.action })
  return NextResponse.json({ ok: true })
}