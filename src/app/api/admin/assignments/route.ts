import { NextRequest, NextResponse } from 'next/server'
import { requireAdminPermission } from '@/lib/admin-guard'
import { PERMISSIONS } from '@/lib/rbac'
import { query } from '@/lib/turso'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * Staff assignment inbox. Filters are optional and parameterised; totals and
 * page counts are computed server-side over the same WHERE clause.
 * Staff access uses `lessons.manage` (see /api/assignments/[id]).
 */

const STATUSES = ['submitted', 'graded', 'needs_resubmission', 'complete', 'incomplete']

const SELECT = `a.id, a.uid, a.lesson_id, a.file_media_id, a.text, a.grade, a.feedback,
  a.status, a.released, a.resubmit_count, a.attempt, a.graded_by, a.graded_at,
  a.created_at, a.updated_at,
  l.title AS lesson_title, c.id AS course_id, c.title AS course_title,
  u.full_name AS student_name, u.display_name AS student_display_name, u.email AS student_email`

export async function GET(req: NextRequest) {
  const admin = await requireAdminPermission(PERMISSIONS.LESSONS_MANAGE)
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const url = new URL(req.url)
  const where: string[] = []
  const args: (string | number)[] = []

  const courseId = Number(url.searchParams.get('courseId') ?? '')
  const lessonId = Number(url.searchParams.get('lessonId') ?? '')
  const uid = (url.searchParams.get('uid') ?? '').trim()
  const status = (url.searchParams.get('status') ?? '').trim()
  if (url.searchParams.get('courseId')) {
    if (!Number.isInteger(courseId)) return NextResponse.json({ error: 'Invalid courseId' }, { status: 400 })
    where.push('c.id = ?'); args.push(courseId)
  }
  if (url.searchParams.get('lessonId')) {
    if (!Number.isInteger(lessonId)) return NextResponse.json({ error: 'Invalid lessonId' }, { status: 400 })
    where.push('a.lesson_id = ?'); args.push(lessonId)
  }
  if (uid) { where.push('a.uid = ?'); args.push(uid) }
  if (status) {
    if (!STATUSES.includes(status)) return NextResponse.json({ error: 'Invalid status' }, { status: 400 })
    where.push('a.status = ?'); args.push(status)
  }
  const w = where.length ? `WHERE ${where.join(' AND ')}` : ''

  const page = Math.max(1, Number(url.searchParams.get('page')) || 1)
  const pageSize = Math.min(100, Math.max(1, Number(url.searchParams.get('pageSize')) || 20))
  const total = Number((await query<{ c: number }>(
    `SELECT COUNT(*) c FROM assignment_submissions a
     LEFT JOIN lessons l ON l.id = a.lesson_id
     LEFT JOIN courses c ON c.id = l.course_id
     LEFT JOIN users u ON u.id = a.uid ${w}`,
    args,
  ))[0]?.c ?? 0)

  const items = await query(
    `SELECT ${SELECT} FROM assignment_submissions a
     LEFT JOIN lessons l ON l.id = a.lesson_id
     LEFT JOIN courses c ON c.id = l.course_id
     LEFT JOIN users u ON u.id = a.uid
     ${w}
     ORDER BY a.created_at DESC, a.attempt DESC
     LIMIT ? OFFSET ?`,
    [...args, pageSize, (page - 1) * pageSize],
  )
  const counts = await query<{ status: string; c: number }>(
    `SELECT a.status, COUNT(*) c FROM assignment_submissions a
     LEFT JOIN lessons l ON l.id = a.lesson_id
     LEFT JOIN courses c ON c.id = l.course_id
     LEFT JOIN users u ON u.id = a.uid
     GROUP BY a.status`,
  )
  return NextResponse.json({
    items,
    total,
    page,
    pageSize,
    pages: Math.max(1, Math.ceil(total / pageSize)),
    counts: Object.fromEntries(counts.map((r) => [r.status, Number(r.c)])),
  })
}
