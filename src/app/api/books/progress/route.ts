import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getCurrentUserId } from '@/lib/session'
import { saveBookProgress } from '@/lib/books'
import { hasBookAccess } from '@/lib/access'
import { query } from '@/lib/turso'

const schema = z.object({
  bookId: z.union([z.string(), z.number()]),
  chapterIndex: z.number().int().min(0),
  completed: z.boolean().optional(),
})

export async function POST(req: Request) {
  const uid = await getCurrentUserId()
  if (!uid) return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  const body = await req.json().catch(() => null)
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
  const { bookId, chapterIndex, completed } = parsed.data
  // Progress can only be written for a book the signed-in user can read.
  const rows = await query<{ access: string }>('SELECT access FROM books WHERE id = ? LIMIT 1', [Number(bookId)])
  if (!rows.length) return NextResponse.json({ error: 'Unknown book' }, { status: 404 })
  const access = await hasBookAccess(uid, { id: Number(bookId), access: rows[0]!.access })
  if (!access.allowed) return NextResponse.json({ error: 'No access to this book' }, { status: 403 })
  await saveBookProgress(uid, bookId, chapterIndex, completed === false ? 0 : 1)
  return NextResponse.json({ ok: true })
}
