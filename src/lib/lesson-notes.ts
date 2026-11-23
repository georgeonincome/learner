import { query, getTursoClient } from '@/lib/turso'

/** Timestamped notes attached to a lesson and owned by one learner. */
export interface LessonNote {
  id: string
  auth_user_id: string
  lesson_id: string
  time_sec: number
  text: string
  created_at: string
  updated_at: string
}

export async function listLessonNotes(uid: string, lessonId: string): Promise<LessonNote[]> {
  return query<LessonNote>(
    'SELECT * FROM lesson_notes WHERE auth_user_id = ? AND lesson_id = ? ORDER BY time_sec, created_at',
    [uid, String(lessonId)],
  )
}

export async function createLessonNote(uid: string, lessonId: string, timeSec: number, text: string): Promise<LessonNote> {
  const id = `ln_${crypto.randomUUID()}`
  await getTursoClient().execute({
    sql: `INSERT INTO lesson_notes (id, auth_user_id, lesson_id, time_sec, text) VALUES (?, ?, ?, ?, ?)`,
    args: [id, uid, String(lessonId), Math.max(0, Math.floor(timeSec)), text],
  })
  const rows = await listLessonNotes(uid, lessonId)
  return rows.find((r) => r.id === id)!
}

export async function updateLessonNote(uid: string, id: string, patch: { text?: string; timeSec?: number }): Promise<boolean> {
  const sets: string[] = []
  const args: (string | number)[] = []
  if (patch.text !== undefined) { sets.push('text = ?'); args.push(patch.text) }
  if (patch.timeSec !== undefined) { sets.push('time_sec = ?'); args.push(Math.max(0, Math.floor(patch.timeSec))) }
  if (!sets.length) return false
  sets.push('updated_at = CURRENT_TIMESTAMP')
  const res = await getTursoClient().execute({
    sql: `UPDATE lesson_notes SET ${sets.join(', ')} WHERE id = ? AND auth_user_id = ?`,
    args: [...args, id, uid],
  })
  return Number(res.rowsAffected ?? 0) > 0
}

export async function deleteLessonNote(uid: string, id: string): Promise<boolean> {
  const res = await getTursoClient().execute({
    sql: 'DELETE FROM lesson_notes WHERE id = ? AND auth_user_id = ?', args: [id, uid],
  })
  return Number(res.rowsAffected ?? 0) > 0
}
