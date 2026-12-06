import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getSessionUser } from '@/lib/session'
import { changePassword } from '@/lib/auth'
import { notifyFromTemplate } from '@/lib/notifications'
import { rateLimit } from '@/lib/rate-limit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ error: 'Sign in required' }, { status: 401 })
  const limit = rateLimit(`changepw:${session.uid}`, { limit: 10, windowMs: 60_000 })
  if (!limit.allowed) return NextResponse.json({ error: 'Too many attempts. Try again shortly.' }, { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } })
  const body = z.object({ currentPassword: z.string().min(1), newPassword: z.string().min(8).max(128) })
    .safeParse(await req.json().catch(() => null))
  if (!body.success) return NextResponse.json({ error: 'Enter a valid current and new password.' }, { status: 400 })
  const ok = await changePassword(session.uid, body.data.currentPassword, body.data.newPassword)
  if (!ok) return NextResponse.json({ error: 'Current password is incorrect, or the new password is too short.' }, { status: 400 })
  void notifyFromTemplate('password_security', session.uid, {})
  return NextResponse.json({ ok: true })
}
