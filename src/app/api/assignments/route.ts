import { NextResponse } from 'next/server'
import { getCurrentUserId } from '@/lib/session'
import { query, getTursoClient } from '@/lib/turso'
import { getLesson } from '@/lib/content'
import { hasEntityAccess } from '@/lib/access'
import { rateLimit } from '@/lib/rate-limit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * Student-facing assignment submissions. The owner is ALWAYS the session uid:
 * client-supplied uid/grade/status/released fields are never read here.
 * A resubmission creates a new attempt row so the full history is retained.
 */

interface SubmissionRow {
  id: string
  uid: string
  lesson_id: number
  file_media_id: string | null
  text: string
  grade: number | null
  feedback: string
  status: string
  released: number
  resubmit_count: number
  attempt: number
  graded_by: string | null
  graded_at: string | null
  created_at: string
  updated_at: string | null
}

const SELECT = `id, uid, lesson_id, file_media_id, text, grade, feedback, status,
  released, resubmit_count, attempt, graded_by, graded_at, created_at, updated_at`

/** Grades stay private to staff until explicitly released to the student. */
function forStudent(row: SubmissionRow) {
  return row.released === 1 ? row : { ...row, grade: null, feedback: '' }
}

async function latest(uid: string, lessonId: number): Promise<SubmissionRow | null> {
  const rows = await query<SubmissionRow>(
    `SELECT ${SELECT} FROM assignment_submissions WHERE uid = ? AND lesson_id = ?
     ORDER BY attempt DESC, created_at DESC LIMIT 1`,
    [uid, lessonId],
  )
  return rows[0] ?? null
}

/** One atomic INSERT that numbers the new attempt from the existing max. */
async function insertAttempt(uid: string, lessonId: number, text: string, fileMediaId: string | null) {
  await getTursoClient().execute({
    sql: `INSERT INTO assignment_submissions
            (id, uid, lesson_id, file_media_id, text, status, released,
             resubmit_count, attempt, created_at, updated_at)
          SELECT ?, ?, ?, ?, ?, 'submitted', 0, COALESCE(MAX(attempt), 0),
                 COALESCE(MAX(attempt), 0) + 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
          FROM assignment_submissions WHERE uid = ? AND lesson_id = ?`,
    args: [`asg_${crypto.randomUUID()}`, uid, lessonId, fileMediaId, text, uid, lessonId],
  })
  return latest(uid, lessonId)
}

/** GET my submissions — scoped strictly to the signed-in user. */
export async function GET() {
  const uid = await getCurrentUserId()
  if (!uid) return NextResponse.json({ error: 'Sign in required' }, { status: 401 })
  const rows = await query<SubmissionRow>(
    `SELECT ${SELECT} FROM assignment_submissions WHERE uid = ? ORDER BY created_at DESC, attempt DESC`,
    [uid],
  )
  return NextResponse.json({ submissions: rows.map(forStudent) })
}

/** Submit an assignment to the instructor review queue. */
export async function POST(req: Request) {
  const uid = await getCurrentUserId()
  if (!uid) return NextResponse.json({ error: 'Sign in required' }, { status: 401 })
  const limit = rateLimit(`assignment:${uid}`, { limit: 20, windowMs: 60_000 })
  if (!limit.allowed) return NextResponse.json({ error: 'Too many submissions' }, { status: 429 })
  const body = await req.json().catch(() => ({}))
  const lessonId = Number(body.lessonId)
  const text = String(body.content ?? '').trim().slice(0, 20_000)
  const fileMediaId = body.fileMediaId ? String(body.fileMediaId).slice(0, 200) : null
  if (!Number.isInteger(lessonId) || (!text && !fileMediaId)) {
    return NextResponse.json({ error: 'Invalid submission' }, { status: 400 })
  }
  const lesson = await getLesson(lessonId)
  if (!lesson) return NextResponse.json({ error: 'Lesson not found' }, { status: 404 })
  const access = await hasEntityAccess(uid, 'course', lesson.course_id)
  if (!access.allowed) return NextResponse.json({ error: 'Enrol to submit this assignment' }, { status: 403 })

  const submission = await insertAttempt(uid, lessonId, text, fileMediaId)
  return NextResponse.json({ ok: true, submission: submission ? forStudent(submission) : null })
}

/**
 * Resubmit an assignment. Allowed only when staff asked for another attempt
 * (status = needs_resubmission); students cannot change grade/status/released.
 */
export async function PATCH(req: Request) {
  const uid = await getCurrentUserId()
  if (!uid) return NextResponse.json({ error: 'Sign in required' }, { status: 401 })
  const limit = rateLimit(`assignment:${uid}`, { limit: 20, windowMs: 60_000 })
  if (!limit.allowed) return NextResponse.json({ error: 'Too many submissions' }, { status: 429 })
  const body = await req.json().catch(() => ({}))
  const text = String(body.content ?? '').trim().slice(0, 20_000)
  const fileMediaId = body.fileMediaId ? String(body.fileMediaId).slice(0, 200) : null
  if (!text && !fileMediaId) return NextResponse.json({ error: 'Invalid submission' }, { status: 400 })

  let current: SubmissionRow | null = null
  if (body.id) {
    const rows = await query<SubmissionRow>(
      `SELECT ${SELECT} FROM assignment_submissions WHERE id = ? AND uid = ? LIMIT 1`,
      [String(body.id), uid],
    )
    current = rows[0] ?? null
    if (!current) return NextResponse.json({ error: 'Submission not found' }, { status: 404 })
  } else if (Number.isInteger(Number(body.lessonId))) {
    current = await latest(uid, Number(body.lessonId))
    if (!current) return NextResponse.json({ error: 'Submission not found' }, { status: 404 })
  } else {
    return NextResponse.json({ error: 'id or lessonId required' }, { status: 400 })
  }

  const newest = await latest(uid, current.lesson_id)
  if (!newest || newest.id !== current.id) {
    return NextResponse.json({ error: 'A newer attempt already exists' }, { status: 409 })
  }
  if (newest.status !== 'needs_resubmission') {
    return NextResponse.json({ error: 'Resubmission is not requested for this assignment' }, { status: 409 })
  }
  const lesson = await getLesson(newest.lesson_id)
  if (!lesson) return NextResponse.json({ error: 'Lesson not found' }, { status: 404 })
  const access = await hasEntityAccess(uid, 'course', lesson.course_id)
  if (!access.allowed) return NextResponse.json({ error: 'Enrol to submit this assignment' }, { status: 403 })

  const submission = await insertAttempt(uid, newest.lesson_id, text, fileMediaId)
  return NextResponse.json({ ok: true, submission: submission ? forStudent(submission) : null })
}
