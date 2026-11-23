import { NextResponse } from 'next/server'
import { getCurrentUserId } from '@/lib/session'
import { hasEntityAccess } from '@/lib/access'
import { createLessonShare } from '@/lib/shares'
import { rateLimit } from '@/lib/rate-limit'
import { z } from 'zod'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const schema = z.object({ courseId: z.number().int().positive(), lessonId: z.string().min(1).max(200) })

/** Create a share URL only for learners who can actually open the lesson. */
export async function POST(req: Request) {
  const uid = await getCurrentUserId()
  if (!uid) return NextResponse.json({ error: 'Sign in required' }, { status: 401 })
  const limit = rateLimit(`share:${uid}`, { limit: 30, windowMs: 60_000 })
  if (!limit.allowed) return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  const parsed = schema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Invalid share request' }, { status: 400 })
  const access = await hasEntityAccess(uid, 'course', parsed.data.courseId)
  if (!access.allowed) return NextResponse.json({ error: 'Enrolment required to share this lesson' }, { status: 403 })
  const share = await createLessonShare(uid, parsed.data.courseId, parsed.data.lessonId)
  return NextResponse.json({ share }, { status: 201 })
}
