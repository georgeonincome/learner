import { NextRequest, NextResponse } from 'next/server'
import { requireAdminPermission } from '@/lib/admin-guard'
import { PERMISSIONS, logAudit } from '@/lib/rbac'
import { registerUser, setUserRole, markEmailVerified } from '@/lib/auth'
import { rateLimit } from '@/lib/rate-limit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MAX_ROWS = 200

function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { field += '"'; i++ }
      else if (ch === '"') quoted = false
      else field += ch
    } else if (ch === '"') quoted = true
    else if (ch === ',') { row.push(field.trim()); field = '' }
    else if (ch === '\n') { row.push(field.trim()); if (row.some(Boolean)) rows.push(row); row = []; field = '' }
    else if (ch !== '\r') field += ch
  }
  row.push(field.trim())
  if (row.some(Boolean)) rows.push(row)
  return rows
}

export async function POST(req: NextRequest) {
  const admin = await requireAdminPermission(PERMISSIONS.USERS_MANAGE)
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const limit = rateLimit(`csv:${admin.uid}`, { limit: 10, windowMs: 60_000 })
  if (!limit.allowed) return NextResponse.json({ error: 'Too many imports' }, { status: 429 })

  const body = await req.json().catch(() => ({}))
  const csv = String(body.csv ?? '')
  const role = ['student', 'instructor', 'admin'].includes(String(body.role)) ? String(body.role) : 'student'
  if (!csv.trim()) return NextResponse.json({ error: 'CSV content required' }, { status: 400 })
  const rows = parseCsv(csv)
  const header = (rows[0] ?? []).map((h) => h.toLowerCase().replace(/^\ufeff/, ''))
  const emailIdx = header.indexOf('email')
  const nameIdx = header.indexOf('name')
  const passwordIdx = header.indexOf('password')
  if (emailIdx < 0) return NextResponse.json({ error: 'CSV must contain an email column' }, { status: 400 })
  const dataRows = rows.slice(1)
  if (dataRows.length > MAX_ROWS) return NextResponse.json({ error: `Maximum ${MAX_ROWS} rows per import` }, { status: 400 })

  const results: { email: string; ok: boolean; error?: string }[] = []
  for (const cells of dataRows) {
    const email = (cells[emailIdx] ?? '').trim().toLowerCase()
    const name = nameIdx >= 0 ? (cells[nameIdx] ?? '').trim() : ''
    const password = passwordIdx >= 0 ? (cells[passwordIdx] ?? '').trim() : ''
    try {
      const user = await registerUser({
        email,
        password: password || `Import${Math.random().toString(36).slice(2, 10)}Aa1!`,
        firstName: name.split(' ')[0],
        lastName: name.split(' ').slice(1).join(' '),
      })
      await markEmailVerified(user.id)
      if (role !== 'student') await setUserRole(user.id, role)
      results.push({ email, ok: true })
    } catch (err) {
      results.push({ email, ok: false, error: err instanceof Error ? err.message : 'Failed' })
    }
  }
  await logAudit(admin.uid, 'users.import', 'users', 'csv', { total: results.length, succeeded: results.filter((r) => r.ok).length, role })
  return NextResponse.json({
    total: results.length,
    succeeded: results.filter((r) => r.ok).length,
    failed: results.filter((r) => !r.ok).length,
    results,
  }, { status: 201 })
}
