import { NextRequest, NextResponse } from 'next/server'
import { randomUUID } from 'node:crypto'
import { getCurrentUserId } from '@/lib/session'
import { query, getTursoClient } from '@/lib/turso'
import { rateLimit, clientKey } from '@/lib/rate-limit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** Create a support request; signed-in users are linked to their account. */
export async function POST(req: NextRequest) {
  const limit = rateLimit(`support:${await clientKey(req)}`, { limit: 10, windowMs: 60_000 })
  if (!limit.allowed) return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  const uid = await getCurrentUserId()
  const body = await req.json().catch(() => ({}))
  const subject = String(body.subject ?? '').trim()
  const message = String(body.body ?? '').trim()
  if (subject.length < 3 || message.length < 10) {
    return NextResponse.json({ error: 'A subject and a message of at least 10 characters are required.' }, { status: 400 })
  }
  const id = randomUUID()
  await getTursoClient().execute({
    sql: 'INSERT INTO support_requests (id, auth_user_id, email, name, subject, body) VALUES (?, ?, ?, ?, ?, ?)',
    args: [id, uid, String(body.email ?? ''), String(body.name ?? ''), subject, message],
  })
  return NextResponse.json({ ok: true, id }, { status: 201 })
}

/** The signed-in user's own requests only. */
export async function GET() {
  const uid = await getCurrentUserId()
  if (!uid) return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  try {
    const rows = await query<any>('SELECT * FROM support_requests WHERE auth_user_id = ? ORDER BY created_at DESC', [uid])
    return NextResponse.json({ items: rows })
  } catch {
    return NextResponse.json({ items: [] })
  }
}
