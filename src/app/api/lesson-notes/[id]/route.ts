import { NextResponse } from 'next/server'
import { getCurrentUserId } from '@/lib/session'
import { deleteLessonNote, updateLessonNote } from '@/lib/lesson-notes'
import { z } from 'zod'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const schema = z.object({
  text: z.string().trim().min(1).max(4000).optional(),
  timeSec: z.number().int().nonnegative().optional(),
})

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const uid = await getCurrentUserId()
  if (!uid) return NextResponse.json({ error: 'Sign in required' }, { status: 401 })
  const parsed = schema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Invalid note' }, { status: 400 })
  const { id } = await params
  const ok = await updateLessonNote(uid, id, parsed.data)
  return NextResponse.json({ ok }, { status: ok ? 200 : 404 })
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const uid = await getCurrentUserId()
  if (!uid) return NextResponse.json({ error: 'Sign in required' }, { status: 401 })
  const { id } = await params
  const ok = await deleteLessonNote(uid, id)
  return NextResponse.json({ ok }, { status: ok ? 200 : 404 })
}
