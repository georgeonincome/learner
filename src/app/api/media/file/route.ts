import { NextResponse } from 'next/server'
import fs from 'node:fs'
import path from 'node:path'
import { getCurrentUserId } from '@/lib/session'
import { query } from '@/lib/turso'
import { getLesson, parseJson } from '@/lib/content'
import { hasEntityAccess, hasBookAccess } from '@/lib/access'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * Protected file delivery. A signed-looking media id alone is not enough: the
 * caller must also own the lesson's course or the referenced book (audit D9).
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const mediaId = String(searchParams.get('mediaId') ?? '')
  const lessonId = String(searchParams.get('lessonId') ?? '')
  const bookId = String(searchParams.get('bookId') ?? '')
  const download = searchParams.get('download') === '1'
  if (!mediaId) return NextResponse.json({ error: 'Missing mediaId' }, { status: 400 })

  const uid = await getCurrentUserId()
  let allowed = false
  if (lessonId) {
    const lesson = await getLesson(Number(lessonId))
    if (!lesson) return NextResponse.json({ error: 'Lesson not found' }, { status: 404 })
    // Bind the media id to this lesson. Without this check, any enrolled user
    // could pass a free lesson id plus a paid book's media id and download it.
    const content = parseJson<{ fileMediaId?: string }>(lesson.content, {})
    if (!content.fileMediaId || content.fileMediaId !== mediaId) {
      return NextResponse.json({ error: 'File does not belong to this lesson' }, { status: 403 })
    }
    allowed = (await hasEntityAccess(uid, 'course', lesson.course_id)).allowed
  } else if (bookId) {
    const rows = await query<{ id: number; access: string; file_media_id: string | null; cover_media_id: string | null }>(
      'SELECT id, access, file_media_id, cover_media_id FROM books WHERE id = ? LIMIT 1', [Number(bookId)],
    )
    if (!rows[0]) return NextResponse.json({ error: 'Book not found' }, { status: 404 })
    if (rows[0].file_media_id !== mediaId && rows[0].cover_media_id !== mediaId) {
      return NextResponse.json({ error: 'File does not belong to this book' }, { status: 403 })
    }
    allowed = (await hasBookAccess(uid, rows[0])).allowed
  } else {
    return NextResponse.json({ error: 'lessonId or bookId required' }, { status: 400 })
  }
  if (!uid || !allowed) return NextResponse.json({ error: 'Purchase or enrolment required to download this file.' }, { status: 403 })

  const rows = await query<{ id: string; driver: string; url: string; filename: string; mime: string }>(
    'SELECT id, driver, url, filename, mime FROM media WHERE id = ? LIMIT 1', [mediaId],
  )
  const media = rows[0]
  if (!media) return NextResponse.json({ error: 'File not found' }, { status: 404 })
  if (media.driver === 'cloudinary' || /^https?:\/\//.test(media.url)) {
    return NextResponse.redirect(media.url)
  }

  // Local driver: resolve inside public/media only (no path traversal).
  const dir = path.resolve(process.cwd(), 'public', 'media')
  const file = path.resolve(dir, path.basename(media.url))
  if (!file.startsWith(dir + path.sep) || !fs.existsSync(file)) {
    return NextResponse.json({ error: 'File not found' }, { status: 404 })
  }
  const buf = fs.readFileSync(file)
  return new NextResponse(new Uint8Array(buf), {
    status: 200,
    headers: {
      'Content-Type': media.mime || 'application/octet-stream',
      'Content-Disposition': `${download ? 'attachment' : 'inline'}; filename="${media.filename.replace(/"/g, '')}"`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
