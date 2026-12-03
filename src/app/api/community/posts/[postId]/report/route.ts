import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getCurrentUserId } from '@/lib/session'
import { createReport } from '@/lib/community'
import { rateLimit } from '@/lib/rate-limit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Ctx = { params: Promise<{ postId: string }> }

const reportSchema = z.object({
  reason: z.string().min(1).max(120),
  details: z.string().max(2000).optional(),
})

export async function POST(req: Request, { params }: Ctx) {
  const { postId } = await params
  const uid = await getCurrentUserId()
  if (!uid) return NextResponse.json({ error: 'Sign in required' }, { status: 401 })
  const limit = rateLimit(`report:${uid}`, { limit: 20, windowMs: 60_000 })
  if (!limit.allowed) return NextResponse.json({ error: 'Too many reports' }, { status: 429 })

  const parsed = reportSchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: parsed.error }, { status: 400 })

  const report = await createReport({ postId, reporterUid: uid, reason: parsed.data.reason, details: parsed.data.details })
  if (!report) return NextResponse.json({ error: 'Post not found' }, { status: 404 })
  return NextResponse.json({ ok: true, id: report.id }, { status: 201 })
}