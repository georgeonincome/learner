import { NextRequest, NextResponse } from 'next/server'
import { requireAdminPermission } from '@/lib/admin-guard'
import { PERMISSIONS, logAudit } from '@/lib/rbac'
import { createLead, createLeadSchema, listLeads } from '@/lib/leads'
import { safeParse } from '@/lib/validation'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const admin = await requireAdminPermission(PERMISSIONS.LEADS_VIEW)
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  try {
    const sp = req.nextUrl.searchParams
    const result = await listLeads({
      stage: sp.get('stage') ?? undefined,
      status: sp.get('status') ?? undefined,
      assignedTo: sp.get('assignedTo') ?? undefined,
      search: sp.get('search') ?? undefined,
      limit: sp.get('limit') ? Number(sp.get('limit')) : undefined,
      offset: sp.get('offset') ? Number(sp.get('offset')) : undefined,
    })
    return NextResponse.json(result)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const admin = await requireAdminPermission(PERMISSIONS.LEADS_MANAGE)
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const parsed = safeParse(createLeadSchema, await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: parsed.error }, { status: 400 })
  try {
    const lead = await createLead(parsed.data)
    await logAudit(admin.uid, 'lead.create', 'leads', lead.id, { email: lead.email, source: lead.source })
    return NextResponse.json({ lead }, { status: 201 })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}