import { NextRequest, NextResponse } from 'next/server'
import { requireAdminPermission } from '@/lib/admin-guard'
import { PERMISSIONS, logAudit } from '@/lib/rbac'
import { query, getTursoClient } from '@/lib/turso'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET() {
  const admin = await requireAdminPermission(PERMISSIONS.SUPPORT_MANAGE)
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  try {
    return NextResponse.json({ items: await query<any>('SELECT * FROM support_requests ORDER BY created_at DESC LIMIT 200') })
  } catch {
    return NextResponse.json({ items: [] })
  }
}

export async function PATCH(req: NextRequest) {
  const admin = await requireAdminPermission(PERMISSIONS.SUPPORT_MANAGE)
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const body = await req.json().catch(() => ({}))
  if (!body.id || !body.status) return NextResponse.json({ error: 'id and status required' }, { status: 400 })
  await getTursoClient().execute({ sql: 'UPDATE support_requests SET status = ? WHERE id = ?', args: [String(body.status), String(body.id)] })
  await logAudit(admin.uid, 'support.status', 'support_requests', String(body.id), { status: body.status })
  return NextResponse.json({ ok: true })
}
