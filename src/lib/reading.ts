import { randomUUID } from 'node:crypto'
import { query, getTursoClient } from '@/lib/turso'

/**
 * Reading engine persistence. Positions use a stable content model —
 * chapter index + character offset — so editing a book's text does not
 * arbitrarily erase bookmarks, highlights, notes or progress.
 */

export interface BookmarkRow {
  id: string
  auth_user_id: string
  book_id: string
  chapter_index: number
  position: number
  label: string
  created_at: string
}

export interface HighlightRow {
  id: string
  auth_user_id: string
  book_id: string
  chapter_index: number
  text: string
  color: string
  range_start: number
  range_end: number
  created_at: string
}

export interface NoteRow {
  id: string
  auth_user_id: string
  book_id: string
  chapter_index: number
  content: string
  created_at: string
  updated_at: string
}

export interface ReadingPreferences {
  auth_user_id: string
  font_size: number
  reading_width: number
  line_height: number
  theme: string
}

export const DEFAULT_PREFERENCES: Omit<ReadingPreferences, 'auth_user_id'> = {
  font_size: 18,
  reading_width: 760,
  line_height: 1.7,
  theme: 'light',
}

// ------------------------------- Bookmarks --------------------------------

export async function listBookmarks(uid: string, bookId: string): Promise<BookmarkRow[]> {
  try {
    return await query<BookmarkRow>(
      'SELECT * FROM bookmarks WHERE auth_user_id = ? AND book_id = ? ORDER BY chapter_index, position',
      [uid, String(bookId)],
    )
  } catch {
    return []
  }
}

export async function addBookmark(uid: string, bookId: string, chapterIndex: number, position = 0, label = ''): Promise<BookmarkRow | null> {
  const id = randomUUID()
  try {
    await getTursoClient().execute({
      sql: `INSERT INTO bookmarks (id, auth_user_id, book_id, chapter_index, position, label)
            VALUES (?, ?, ?, ?, ?, ?)`,
      args: [id, uid, String(bookId), chapterIndex, position, label],
    })
    return (await listBookmarks(uid, bookId)).find((b) => b.id === id) ?? null
  } catch {
    return null
  }
}

export async function removeBookmark(uid: string, id: string): Promise<void> {
  try {
    await getTursoClient().execute({ sql: 'DELETE FROM bookmarks WHERE id = ? AND auth_user_id = ?', args: [id, uid] })
  } catch { /* ignore */ }
}

// ------------------------------- Highlights -------------------------------

export async function listHighlights(uid: string, bookId: string): Promise<HighlightRow[]> {
  try {
    return await query<HighlightRow>(
      'SELECT * FROM highlights WHERE auth_user_id = ? AND book_id = ? ORDER BY chapter_index, range_start',
      [uid, String(bookId)],
    )
  } catch {
    return []
  }
}

export async function addHighlight(uid: string, bookId: string, data: {
  chapterIndex: number; text: string; color?: string; rangeStart?: number; rangeEnd?: number
}): Promise<HighlightRow | null> {
  const id = randomUUID()
  try {
    await getTursoClient().execute({
      sql: `INSERT INTO highlights (id, auth_user_id, book_id, chapter_index, text, color, range_start, range_end)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [id, uid, String(bookId), data.chapterIndex, data.text, data.color ?? 'yellow', data.rangeStart ?? 0, data.rangeEnd ?? 0],
    })
    return (await listHighlights(uid, bookId)).find((h) => h.id === id) ?? null
  } catch {
    return null
  }
}

export async function removeHighlight(uid: string, id: string): Promise<void> {
  try {
    await getTursoClient().execute({ sql: 'DELETE FROM highlights WHERE id = ? AND auth_user_id = ?', args: [id, uid] })
  } catch { /* ignore */ }
}

// --------------------------------- Notes ----------------------------------

export async function listNotes(uid: string, bookId: string): Promise<NoteRow[]> {
  try {
    return await query<NoteRow>(
      'SELECT * FROM notes WHERE auth_user_id = ? AND book_id = ? ORDER BY updated_at DESC',
      [uid, String(bookId)],
    )
  } catch {
    return []
  }
}

export async function saveNote(uid: string, bookId: string, chapterIndex: number, content: string, id?: string): Promise<NoteRow | null> {
  const noteId = id ?? randomUUID()
  try {
    if (id) {
      await getTursoClient().execute({
        sql: 'UPDATE notes SET content = ?, chapter_index = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND auth_user_id = ?',
        args: [content, chapterIndex, id, uid],
      })
    } else {
      await getTursoClient().execute({
        sql: `INSERT INTO notes (id, auth_user_id, book_id, chapter_index, content) VALUES (?, ?, ?, ?, ?)`,
        args: [noteId, uid, String(bookId), chapterIndex, content],
      })
    }
    return (await listNotes(uid, bookId)).find((n) => n.id === noteId) ?? null
  } catch {
    return null
  }
}

export async function removeNote(uid: string, id: string): Promise<void> {
  try {
    await getTursoClient().execute({ sql: 'DELETE FROM notes WHERE id = ? AND auth_user_id = ?', args: [id, uid] })
  } catch { /* ignore */ }
}

// ------------------------------ Preferences -------------------------------

export async function getReadingPreferences(uid: string): Promise<ReadingPreferences> {
  const fallback = { auth_user_id: uid, ...DEFAULT_PREFERENCES }
  if (!uid) return fallback
  try {
    const rows = await query<ReadingPreferences>('SELECT * FROM reading_preferences WHERE auth_user_id = ?', [uid])
    return rows[0] ?? fallback
  } catch {
    return fallback
  }
}

export type ReadingPreferenceInput = Partial<Omit<ReadingPreferences, 'auth_user_id'>> & {
  fontSize?: number
  readingWidth?: number
  lineHeight?: number
}

export async function saveReadingPreferences(uid: string, input: ReadingPreferenceInput): Promise<ReadingPreferences> {
  const current = await getReadingPreferences(uid)
  // Accept both snake_case (DB shape) and camelCase (API payload shape).
  const normalized: Partial<Omit<ReadingPreferences, 'auth_user_id'>> = {
    ...input,
    ...(input.fontSize !== undefined ? { font_size: input.fontSize } : {}),
    ...(input.readingWidth !== undefined ? { reading_width: input.readingWidth } : {}),
    ...(input.lineHeight !== undefined ? { line_height: input.lineHeight } : {}),
  }
  const next = { ...current, ...normalized, auth_user_id: uid }
  try {
    await getTursoClient().execute({
      sql: `INSERT INTO reading_preferences (auth_user_id, font_size, reading_width, line_height, theme)
            VALUES (?, ?, ?, ?, ?)
            ON CONFLICT(auth_user_id) DO UPDATE SET font_size = excluded.font_size,
              reading_width = excluded.reading_width, line_height = excluded.line_height,
              theme = excluded.theme, updated_at = CURRENT_TIMESTAMP`,
      args: [uid, next.font_size, next.reading_width, next.line_height, next.theme],
    })
  } catch { /* ignore */ }
  return next
}

// --------------------------- Reading sessions -----------------------------

export async function startReadingSession(uid: string, bookId: string, chapterIndex = 0): Promise<string | null> {
  const id = randomUUID()
  try {
    await getTursoClient().execute({
      sql: 'INSERT INTO reading_sessions (id, auth_user_id, book_id, chapter_index) VALUES (?, ?, ?, ?)',
      args: [id, uid, String(bookId), chapterIndex],
    })
    return id
  } catch {
    return null
  }
}

export async function endReadingSession(uid: string, id: string): Promise<void> {
  try {
    await getTursoClient().execute({
      sql: `UPDATE reading_sessions SET ended_at = CURRENT_TIMESTAMP,
            seconds = MAX(0, CAST((julianday('now') - julianday(started_at)) * 86400 AS INTEGER))
            WHERE id = ? AND auth_user_id = ?`,
      args: [id, uid],
    })
  } catch { /* ignore */ }
}

export async function listReadingHistory(uid: string, limit = 30) {
  try {
    return await query<any>(
      'SELECT * FROM reading_sessions WHERE auth_user_id = ? ORDER BY started_at DESC LIMIT ?',
      [uid, limit],
    )
  } catch {
    return []
  }
}

/** Last opened book/position derived from the most recent book progress row. */
export async function getLastReadPosition(uid: string, bookId?: string) {
  try {
    const rows = bookId
      ? await query<any>('SELECT * FROM book_progress WHERE auth_user_id = ? AND book_id = ? ORDER BY updated_at DESC LIMIT 1', [uid, String(bookId)])
      : await query<any>('SELECT * FROM book_progress WHERE auth_user_id = ? ORDER BY updated_at DESC LIMIT 1', [uid])
    return rows[0] ?? null
  } catch {
    return null
  }
}
