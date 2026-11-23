import { NextResponse } from 'next/server'
import { getCurrentUserId } from '@/lib/session'
import { requireAdminPermission } from '@/lib/admin-guard'
import { PERMISSIONS, logAudit } from '@/lib/rbac'
import { query, getTursoClient } from '@/lib/turso'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * Single submission. Reads are allowed for the owner or authorised staff;
 * grade/feedback/status/released writes are staff-only.
 *
 * Permission choice: `lessons.manage` — assignments are lesson-scoped teaching
 * artefacts and the seeded `instructor` role already carries that permission.
 */

const STATUSES = ['submitted', 'graded', 'needs_resubmission', 'complete', 'incomplete'] as const

const SELECT = `a.id, a.uid, a.lesson_id, a.file_media_id, a.text, a.grade, a.feedback,
  a.status, a.released, a.resubmit_count, a.attempt, a.graded_by, a.graded_at,
  a.created_at, a.updated_at,
  l.title AS lesson_title, c.id AS course_id, c.title AS course_title,
  u.full_name AS student_name, u.email AS student_email`

interface SubmissionRow {
  id: string
  uid: string
  lesson_id: number
  text: string
  status: string
  released: number
  grade: number | null
  feedback: string
  [key: string]: unknown
}

async function load(id: string): Promise<SubmissionRow | null> {
  const rows = await query<SubmissionRow>(
    `SELECT ${SELECT} FROM assignment_submissions a
     LEFT JOIN lessons l ON l.id = a.lesson_id
     LEFT JOIN courses c ON c.id = l.course_id
     LEFT JOIN users u ON u.id = a.uid
     WHERE a.id = ? LIMIT 1`,
    [id],
  )
  return rows[0] ?? null
}

type Ctx = { params: Promise<{ id: string }> }

/** Owner-or-admin read. Students see grade/feedback only once released. */
export async function GET(_req: Request, { params }: Ctx) {
  const uid = await getCurrentUserId()
  if (!uid) return NextResponse.json({ error: 'Sign in required' }, { status: 401 })
  const { id } = await params
  const row = await load(id)
  if (!row) return NextResponse.json({ error: 'Submission not found' }, { status: 404 })
  const admin = await requireAdminPermission(PERMISSIONS.LESSONS_MANAGE)
  if (!admin && row.uid !== uid) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const submission = !admin && row.released !== 1 ? { ...row, grade: null, feedback: '' } : row
  return NextResponse.json({ submission })
}

/** Grade / feedback / status / release — authorised staff only. */
export async function PATCH(req: Request, { params }: Ctx) {
  const admin = await requireAdminPermission(PERMISSIONS.LESSONS_MANAGE)
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { id } = await params
  const existing = await load(id)
  if (!existing) return NextResponse.json({ error: 'Submission not found' }, { status: 404 })

  const body = await req.json().catch(() => ({}))
  const sets: string[] = []
  const args: unknown[] = []

  if (Object.prototype.hasOwnProperty.call(body, 'grade')) {
    const grade = body.grade === null || body.grade === '' ? null : Number(body.grade)
    if (grade !== null && !Number.isFinite(grade)) {
      return NextResponse.json({ error: 'grade must be a number' }, { status: 400 })
    }
    sets.push('grade = ?')
    args.push(grade)
  }
  if (Object.prototype.hasOwnProperty.call(body, 'feedback')) {
    sets.push('feedback = ?')
    args.push(String(body.feedback ?? '').slice(0, 20_000))
  }
  if (Object.prototype.hasOwnProperty.call(body, 'status')) {
    const status = String(body.status ?? '')
    if (!STATUSES.includes(status as (typeof STATUSES)[number])) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 })
    }
    sets.push('status = ?')
    args.push(status)
  }
  if (Object.prototype.hasOwnProperty.call(body, 'released')) {
    if (typeof body.released !== 'boolean') {
      return NextResponse.json({ error: 'released must be a boolean' }, { status: 400 })
    }
    sets.push('released = ?')
    args.push(body.released ? 1 : 0)
  }
  if (!sets.length) return NextResponse.json({ error: 'No grading fields supplied' }, { status: 400 })

  sets.push('graded_by = ?', 'graded_at = CURRENT_TIMESTAMP', 'updated_at = CURRENT_TIMESTAMP')
  args.push(admin.uid, id)
  await getTursoClient().execute({
    sql: `UPDATE assignment_submissions SET ${sets.join(', ')} WHERE id = ?`,
    args: args as never[],
  })
  await logAudit(admin.uid, 'assignment.grade', 'assignment_submissions', id, {
    status: body.status ?? existing.status,
    grade: body.grade ?? existing.grade,
    released: body.released ?? existing.released === 1,
  })
  const submission = await load(id)
  return NextResponse.json({ ok: true, submission })
}
