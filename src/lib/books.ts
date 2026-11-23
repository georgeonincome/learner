import { query, getTursoClient } from '@/lib/turso'

/**
 * Book reading infrastructure. Books are read through the reference course-watch
 * layout with per-chapter progress, resumable reading and a chapter sidebar.
 * Mirrors the lesson-progress pattern from src/lib/learning.ts.
 */

export interface BookProgressRow {
  id: string
  auth_user_id: string
  book_id: string
  chapter_index: number
  completed: number
  updated_at: string
}

async function ensureBookProgress() {
  await getTursoClient().execute(
    `CREATE TABLE IF NOT EXISTS book_progress (
       id TEXT PRIMARY KEY,
       auth_user_id TEXT NOT NULL,
       book_id TEXT NOT NULL,
       chapter_index INTEGER NOT NULL,
       completed INTEGER NOT NULL DEFAULT 0,
       updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
     )`,
  )
  await getTursoClient().execute(
    `CREATE UNIQUE INDEX IF NOT EXISTS idx_book_progress_user_book_chapter
     ON book_progress(auth_user_id, book_id, chapter_index)`,
  )
}

export async function listBookProgress(uid: string, bookId: string | number): Promise<BookProgressRow[]> {
  if (!uid) return []
  try {
    await ensureBookProgress()
    return await query<BookProgressRow>(
      `SELECT id, auth_user_id, book_id, chapter_index, completed, updated_at
         FROM book_progress WHERE auth_user_id = ? AND book_id = ? ORDER BY chapter_index`,
      [uid, String(bookId)],
    )
  } catch {
    return []
  }
}

export async function saveBookProgress(uid: string, bookId: string | number, chapterIndex: number, completed: number) {
  if (!uid) return
  await ensureBookProgress()
  const id = `${uid}:book:${bookId}:${chapterIndex}`
  await getTursoClient().execute({
    sql: `INSERT INTO book_progress (id, auth_user_id, book_id, chapter_index, completed)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET completed = excluded.completed, updated_at = CURRENT_TIMESTAMP`,
    args: [id, uid, String(bookId), chapterIndex, completed],
  })
}

export function bookPercent(rows: BookProgressRow[], chapters: number): number {
  if (!chapters) return 0
  const done = rows.filter((r) => r.completed === 1).length
  return Math.round((done / chapters) * 100)
}
