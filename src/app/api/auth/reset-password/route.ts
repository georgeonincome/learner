import { NextResponse } from 'next/server'
import { z } from 'zod'
import { resetPassword } from '@/lib/auth'
import { rateLimit, clientKey } from '@/lib/rate-limit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  const limit = rateLimit(`resetpw:${await clientKey(req)}`, { limit: 10, windowMs: 60_000 })
  if (!limit.allowed) return NextResponse.json({ error: 'Too many attempts. Try again shortly.' }, { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } })
  const body = z.object({ token: z.string().min(10), password: z.string().min(8).max(128) })
    .safeParse(await req.json().catch(() => null))
  if (!body.success) return NextResponse.json({ error: 'Enter a new password of at least 8 characters.' }, { status: 400 })
  const ok = await resetPassword(body.data.token, body.data.password)
  if (!ok) return NextResponse.json({ error: 'This reset link is invalid or has expired.' }, { status: 400 })
  return NextResponse.json({ ok: true })
}
