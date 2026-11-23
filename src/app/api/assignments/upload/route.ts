import { NextResponse } from 'next/server'
import { getCurrentUserId } from '@/lib/session'
import { isSafeUploadName, storeUpload } from '@/lib/media'
import { rateLimit } from '@/lib/rate-limit'
import { getLesson } from '@/lib/content'
import { hasEntityAccess } from '@/lib/access'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const ALLOWED = ['image/png', 'image/jpeg', 'image/webp', 'application/pdf', 'text/plain', 'application/octet-stream']
const DENIED_EXT = /\.(svg|svgz|html?|xhtml|js|mjs|php|cgi)$/i
const MAX_BYTES = 10 * 1024 * 1024

/** Student upload for an assignment submission (file size/type checked). */
export async function POST(req: Request) {
  const uid = await getCurrentUserId()
  if (!uid) return NextResponse.json({ error: 'Sign in required' }, { status: 401 })
  const limit = rateLimit(`assignment-upload:${uid}`, { limit: 20, windowMs: 60_000 })
  if (!limit.allowed) return NextResponse.json({ error: 'Too many uploads' }, { status: 429 })

  const form = await req.formData().catch(() => null)
  const file = form?.get('file')
  const lessonId = Number(form?.get('lessonId') ?? 0)
  if (!(file instanceof File)) return NextResponse.json({ error: 'file required' }, { status: 400 })
  if (!Number.isInteger(lessonId)) return NextResponse.json({ error: 'lessonId required' }, { status: 400 })
  const lesson = await getLesson(lessonId)
  if (!lesson || lesson.lesson_type !== 'asgmt') return NextResponse.json({ error: 'Assignment lesson not found' }, { status: 404 })
  if (!(await hasEntityAccess(uid, 'course', lesson.course_id)).allowed) {
    return NextResponse.json({ error: 'Enrolment required' }, { status: 403 })
  }
  if (file.size > MAX_BYTES) return NextResponse.json({ error: 'File too large (max 10MB)' }, { status: 413 })
  if (!isSafeUploadName(file.name) || !ALLOWED.includes(file.type || 'application/octet-stream')) {
    return NextResponse.json({ error: 'Unsupported file type' }, { status: 415 })
  }
  const record = await storeUpload(Buffer.from(await file.arrayBuffer()), file.name, file.type || 'application/octet-stream', uid)
  return NextResponse.json({ item: record }, { status: 201 })
}
