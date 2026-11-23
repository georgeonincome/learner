import crypto from 'node:crypto'
import { query, getTursoClient } from '@/lib/turso'

export interface LessonShare {
  token: string
  auth_user_id: string
  course_id: number
  lesson_id: string
  created_at: string
  expires_at: string | null
}

/** Create a capability URL for a lesson. The API caller must already have access. */
export async function createLessonShare(uid: string, courseId: number, lessonId: string): Promise<LessonShare> {
  const token = crypto.randomBytes(16).toString('hex')
  const expiresAt = new Date(Date.now() + 7 * 86400_000).toISOString()
  await getTursoClient().execute({
    sql: `INSERT INTO lesson_shares (token, auth_user_id, course_id, lesson_id, expires_at) VALUES (?, ?, ?, ?, ?)`,
    args: [token, uid, courseId, String(lessonId), expiresAt],
  })
  return { token, auth_user_id: uid, course_id: courseId, lesson_id: String(lessonId), created_at: new Date().toISOString(), expires_at: expiresAt }
}

export async function getValidLessonShare(token: string): Promise<LessonShare | null> {
  // Compare numeric timestamps: ISO strings compared with SQLite's
  // `datetime('now')` leave tokens valid until midnight after expiry.
  const rows = await query<LessonShare>('SELECT * FROM lesson_shares WHERE token = ? LIMIT 1', [token])
  const row = rows[0]
  if (!row) return null
  if (row.expires_at && Date.parse(row.expires_at) <= Date.now()) return null
  return row
}
