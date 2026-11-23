import { NextResponse } from 'next/server'
import { getCurrentUserId, getSessionUser } from '@/lib/session'
import { createLessonDiscussion, listLessonDiscussions } from '@/lib/lesson-discussions'
import { rateLimit } from '@/lib/rate-limit'
import { z } from 'zod'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const schema = z.object({
  lessonId: z.string().min(1).max(200),
  body: z.string().trim().min(1).max(4000),
})

export async function GET(req: Request) {
  const lessonId = new URL(req.url).searchParams.get('lessonId') ?? ''
  if (!lessonId) return NextResponse.json({ error: 'lessonId required' }, { status: 400 })
  return NextResponse.json({ items: await listLessonDiscussions(lessonId) })
}

export async function POST(req: Request) {
  const uid = await getCurrentUserId()
  if (!uid) return NextResponse.json({ error: 'Sign in required' }, { status: 401 })
  const limit = rateLimit(`lesson-discussion:${uid}`, { limit: 30, windowMs: 60_000 })
  if (!limit.allowed) return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  const parsed = schema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Invalid discussion post' }, { status: 400 })
  const session = await getSessionUser()
  const item = await createLessonDiscussion(uid, session?.name ?? 'Learner', parsed.data.lessonId, parsed.data.body)
  return NextResponse.json({ item }, { status: 201 })
}
