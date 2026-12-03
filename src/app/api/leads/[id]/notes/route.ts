import { NextRequest, NextResponse } from 'next/server'
import { requireAdminPermission } from '@/lib/admin-guard'
import { PERMISSIONS, logAudit } from '@/lib/rbac'
import { addLeadNote, getLead, leadNoteSchema } from '@/lib/leads'
import { safeParse } from '@/lib/validation'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Ctx = { params: Promise<{ id: string }> }

export async function POST(req: NextRequest, ctx: Ctx) {
  const admin = await requireAdminPermission(PERMISSIONS.LEADS_MANAGE)
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { id } = await ctx.params
  const parsed = safeParse(leadNoteSchema, await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: parsed.error }, { status: 400 })
  try {
    const found = await getLead(id)
    if (!found) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    const note = await addLeadNote(id, admin.uid, parsed.data.kind ?? 'note', parsed.data.body)
    await logAudit(admin.uid, 'lead.note', 'leads', id, { kind: note.kind })
    return NextResponse.json({ note }, { status: 201 })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}