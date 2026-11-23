import { query, getTursoClient } from '@/lib/turso'

/** Basic lesson discussion — the reference shows a Description/Discussion pair, not a social network. */
export interface LessonDiscussion {
  id: string
  auth_user_id: string
  author_name: string
  lesson_id: string
  body: string
  created_at: string
}

export async function listLessonDiscussions(lessonId: string, limit = 50): Promise<LessonDiscussion[]> {
  return query<LessonDiscussion>(
    `SELECT id, auth_user_id, author_name, lesson_id, body, created_at
       FROM lesson_discussions WHERE lesson_id = ? AND deleted_at IS NULL
      ORDER BY created_at DESC LIMIT ?`,
    [String(lessonId), limit],
  )
}

export async function createLessonDiscussion(uid: string, authorName: string, lessonId: string, body: string): Promise<LessonDiscussion> {
  const id = `ld_${crypto.randomUUID()}`
  await getTursoClient().execute({
    sql: `INSERT INTO lesson_discussions (id, auth_user_id, author_name, lesson_id, body) VALUES (?, ?, ?, ?, ?)`,
    args: [id, uid, authorName, String(lessonId), body],
  })
  const rows = await listLessonDiscussions(lessonId)
  return rows.find((r) => r.id === id)!
}

export async function deleteLessonDiscussion(uid: string, id: string, isStaff = false): Promise<boolean> {
  const res = await getTursoClient().execute({
    sql: `UPDATE lesson_discussions SET deleted_at = CURRENT_TIMESTAMP
           WHERE id = ? AND deleted_at IS NULL ${isStaff ? '' : 'AND auth_user_id = ?'}`,
    args: isStaff ? [id] : [id, uid],
  })
  return Number(res.rowsAffected ?? 0) > 0
}
