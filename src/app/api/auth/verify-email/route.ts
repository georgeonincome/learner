import { NextResponse } from 'next/server'
import { z } from 'zod'
import { verifyEmailToken } from '@/lib/auth'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  const body = z.object({ token: z.string().min(10) }).safeParse(await req.json().catch(() => null))
  if (!body.success) return NextResponse.json({ error: 'Invalid token' }, { status: 400 })
  const ok = await verifyEmailToken(body.data.token)
  if (!ok) return NextResponse.json({ error: 'This verification link is invalid or has expired.' }, { status: 400 })
  return NextResponse.json({ ok: true })
}
