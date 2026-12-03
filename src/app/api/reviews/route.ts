import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getCurrentUserId } from '@/lib/session'
import { getCourse } from '@/lib/content'
import { query, getTursoClient } from '@/lib/turso'
import { rateLimit } from '@/lib/rate-limit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const reviewSchema = z.object({
  courseId: z.coerce.number().int().positive(),
  rating: z.coerce.number().int().min(1).max(5),
  body: z.string().trim().max(5000).optional().default(''),
})

/** Public, read-only summary for a course (used on the course detail page). */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const courseId = Number(searchParams.get('courseId'))
  if (!Number.isFinite(courseId) || courseId <= 0) {
    return NextResponse.json({ error: 'Valid courseId required' }, { status: 400 })
  }
  try {
    const rows = await query<{ rating: number; body: string; created_at: string }>(
      'SELECT rating, body, created_at FROM course_reviews WHERE course_id = ? ORDER BY created_at DESC LIMIT 50',
      [courseId],
    )
    const count = rows.length
    const average = count ? Math.round((rows.reduce((s, r) => s + r.rating, 0) / count) * 10) / 10 : 0
    return NextResponse.json({ items: rows, count, average })
  } catch {
    return NextResponse.json({ items: [], count: 0, average: 0 })
  }
}

/** Submit or update the signed-in learner's review for a course. */
export async function POST(req: Request) {
  const uid = await getCurrentUserId()
  if (!uid) return NextResponse.json({ error: 'Sign in required' }, { status: 401 })
  const limit = rateLimit(`review:${uid}`, { limit: 20, windowMs: 60_000 })
  if (!limit.allowed) return NextResponse.json({ error: 'Too many requests' }, { status: 429 })

  let parsed: z.infer<typeof reviewSchema>
  try { parsed = reviewSchema.parse(await req.json()) } catch {
    return NextResponse.json({ error: 'Invalid review payload' }, { status: 400 })
  }
  const course = await getCourse(parsed.courseId)
  if (!course) return NextResponse.json({ error: 'Course not found' }, { status: 404 })

  const id = `rev_${uid}_${parsed.courseId}`
  await getTursoClient().execute({
    sql: `INSERT INTO course_reviews (id, auth_user_id, course_id, rating, body, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))
          ON CONFLICT(auth_user_id, course_id) DO UPDATE SET
            rating = excluded.rating, body = excluded.body, updated_at = datetime('now')`,
    args: [id, uid, parsed.courseId, parsed.rating, parsed.body],
  })
  return NextResponse.json({ ok: true, review: { id, courseId: parsed.courseId, rating: parsed.rating, body: parsed.body } }, { status: 201 })
}
