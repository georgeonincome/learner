import { NextResponse } from 'next/server'
import { z } from 'zod'
import { resetPassword } from '@/lib/auth'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  const body = z.object({ token: z.string().min(10), password: z.string().min(8).max(128) })
    .safeParse(await req.json().catch(() => null))
  if (!body.success) return NextResponse.json({ error: 'Enter a new password of at least 8 characters.' }, { status: 400 })
  const ok = await resetPassword(body.data.token, body.data.password)
  if (!ok) return NextResponse.json({ error: 'This reset link is invalid or has expired.' }, { status: 400 })
  return NextResponse.json({ ok: true })
}
