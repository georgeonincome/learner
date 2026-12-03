import { NextRequest, NextResponse } from 'next/server'
import { requireAdminPermission } from '@/lib/admin-guard'
import { PERMISSIONS, logAudit } from '@/lib/rbac'
import { getLead, updateLead, updateLeadSchema } from '@/lib/leads'
import { safeParse } from '@/lib/validation'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Ctx = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, ctx: Ctx) {
  const admin = await requireAdminPermission(PERMISSIONS.LEADS_VIEW)
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { id } = await ctx.params
  try {
    const result = await getLead(id)
    if (!result) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json(result)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest, ctx: Ctx) {
  const admin = await requireAdminPermission(PERMISSIONS.LEADS_MANAGE)
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { id } = await ctx.params
  const parsed = safeParse(updateLeadSchema, await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: parsed.error }, { status: 400 })
  try {
    const lead = await updateLead(id, parsed.data, admin.uid)
    if (!lead) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    await logAudit(admin.uid, 'lead.update', 'leads', id, parsed.data)
    return NextResponse.json({ lead })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}