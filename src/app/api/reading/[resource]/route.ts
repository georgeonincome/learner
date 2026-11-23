import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUserId } from '@/lib/session'
import { saveBookProgress } from '@/lib/books'
import { hasBookAccess } from '@/lib/access'
import { query } from '@/lib/turso'
import {
  listBookmarks, addBookmark, removeBookmark,
  listHighlights, addHighlight, removeHighlight,
  listNotes, saveNote, removeNote,
  getReadingPreferences, saveReadingPreferences,
  listReadingHistory, startReadingSession, endReadingSession, getLastReadPosition,
} from '@/lib/reading'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Ctx = { params: Promise<{ resource: string }> }

export async function GET(req: NextRequest, { params }: Ctx) {
  const uid = await getCurrentUserId()
  if (!uid) return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  const { resource } = await params
  const url = new URL(req.url)
  const bookId = url.searchParams.get('bookId') ?? ''
  switch (resource) {
    case 'bookmarks': return NextResponse.json({ items: await listBookmarks(uid, bookId) })
    case 'highlights': return NextResponse.json({ items: await listHighlights(uid, bookId) })
    case 'notes': return NextResponse.json({ items: await listNotes(uid, bookId) })
    case 'preferences': return NextResponse.json({ preferences: await getReadingPreferences(uid) })
    case 'history': return NextResponse.json({ items: await listReadingHistory(uid) })
    case 'position': return NextResponse.json({ position: await getLastReadPosition(uid, bookId || undefined) })
    default: return NextResponse.json({ error: 'Unknown resource' }, { status: 404 })
  }
}

export async function POST(req: NextRequest, { params }: Ctx) {
  const uid = await getCurrentUserId()
  if (!uid) return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  const { resource } = await params
  const body = await req.json().catch(() => ({}))
  const bookId = String(body.bookId ?? '')
  // Book-scoped reading state may only be written for books the user can
  // actually read. Preferences are global to the user and need no bookId.
  if (['bookmarks', 'highlights', 'notes', 'position'].includes(resource)) {
    if (!bookId) return NextResponse.json({ error: 'bookId required' }, { status: 400 })
    const numericId = Number(bookId)
    if (!Number.isFinite(numericId)) return NextResponse.json({ error: 'Invalid bookId' }, { status: 400 })
    // Never trust a client-supplied access rule — read the book's own rule.
    const bookRows = await query<{ access: string }>('SELECT access FROM books WHERE id = ? LIMIT 1', [numericId])
    if (!bookRows.length) return NextResponse.json({ error: 'Unknown book' }, { status: 404 })
    const bookAccess = await hasBookAccess(uid, { id: numericId, access: bookRows[0]!.access })
    if (!bookAccess.allowed) return NextResponse.json({ error: 'No access to this book' }, { status: 403 })
  }
  switch (resource) {
    case 'bookmarks': {
      if (!bookId) return NextResponse.json({ error: 'bookId required' }, { status: 400 })
      const item = await addBookmark(uid, bookId, Number(body.chapterIndex) || 0, Number(body.position) || 0, String(body.label ?? ''))
      return NextResponse.json({ item }, { status: 201 })
    }
    case 'highlights': {
      if (!bookId || !body.text) return NextResponse.json({ error: 'bookId and text required' }, { status: 400 })
      const item = await addHighlight(uid, bookId, {
        chapterIndex: Number(body.chapterIndex) || 0, text: String(body.text),
        color: String(body.color ?? 'yellow'), rangeStart: Number(body.rangeStart) || 0, rangeEnd: Number(body.rangeEnd) || 0,
      })
      return NextResponse.json({ item }, { status: 201 })
    }
    case 'notes': {
      if (!bookId) return NextResponse.json({ error: 'bookId required' }, { status: 400 })
      const item = await saveNote(uid, bookId, Number(body.chapterIndex) || 0, String(body.content ?? ''), body.id ? String(body.id) : undefined)
      return NextResponse.json({ item }, { status: 201 })
    }
    case 'preferences': {
      const preferences = await saveReadingPreferences(uid, {
        ...(body.fontSize !== undefined ? { font_size: Number(body.fontSize) } : {}),
        ...(body.readingWidth !== undefined ? { reading_width: Number(body.readingWidth) } : {}),
        ...(body.lineHeight !== undefined ? { line_height: Number(body.lineHeight) } : {}),
        ...(body.theme ? { theme: String(body.theme) } : {}),
      })
      return NextResponse.json({ preferences })
    }
    case 'position': {
      if (!bookId) return NextResponse.json({ error: 'bookId required' }, { status: 400 })
      const chapterIndex = Number(body.chapterIndex) || 0
      // Opening/resuming a chapter records a session and a resume position, but
      // must never overwrite completion. Previously this path wrote
      // `completed: 0` on every mount, silently erasing finished chapters.
      if (typeof body.completed === 'boolean' || typeof body.completed === 'number') {
        await saveBookProgress(uid, bookId, chapterIndex, body.completed ? 1 : 0)
      }
      if (body.endSession && body.sessionId) await endReadingSession(uid, String(body.sessionId))
      const sessionId = body.endSession ? null : await startReadingSession(uid, bookId, chapterIndex)
      return NextResponse.json({ ok: true, sessionId, position: await getLastReadPosition(uid, bookId) })
    }
    default: return NextResponse.json({ error: 'Unknown resource' }, { status: 404 })
  }
}

export async function DELETE(req: NextRequest, { params }: Ctx) {
  const uid = await getCurrentUserId()
  if (!uid) return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  const { resource } = await params
  const url = new URL(req.url)
  const id = url.searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 })
  if (resource === 'bookmarks') await removeBookmark(uid, id)
  else if (resource === 'highlights') await removeHighlight(uid, id)
  else if (resource === 'notes') await removeNote(uid, id)
  else return NextResponse.json({ error: 'Unknown resource' }, { status: 404 })
  return NextResponse.json({ ok: true })
}
