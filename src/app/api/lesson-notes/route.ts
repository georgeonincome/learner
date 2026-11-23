import { NextResponse } from 'next/server'
import { getCurrentUserId } from '@/lib/session'
import { createLessonNote, listLessonNotes } from '@/lib/lesson-notes'
import { rateLimit } from '@/lib/rate-limit'
import { z } from 'zod'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const schema = z.object({
  lessonId: z.string().min(1).max(200),
  timeSec: z.number().int().nonnegative().max(86400 * 30).default(0),
  text: z.string().trim().min(1).max(4000),
})

export async function GET(req: Request) {
  const uid = await getCurrentUserId()
  if (!uid) return NextResponse.json({ error: 'Sign in required' }, { status: 401 })
  const lessonId = new URL(req.url).searchParams.get('lessonId') ?? ''
  if (!lessonId) return NextResponse.json({ error: 'lessonId required' }, { status: 400 })
  return NextResponse.json({ items: await listLessonNotes(uid, lessonId) })
}

export async function POST(req: Request) {
  const uid = await getCurrentUserId()
  if (!uid) return NextResponse.json({ error: 'Sign in required' }, { status: 401 })
  const limit = rateLimit(`lesson-note:${uid}`, { limit: 60, windowMs: 60_000 })
  if (!limit.allowed) return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  const parsed = schema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Invalid note' }, { status: 400 })
  const note = await createLessonNote(uid, parsed.data.lessonId, parsed.data.timeSec, parsed.data.text)
  return NextResponse.json({ item: note }, { status: 201 })
}
