import { NextResponse } from 'next/server'
import { requireAdminPermission } from '@/lib/admin-guard'
import { PERMISSIONS } from '@/lib/rbac'
import { rateLimit } from '@/lib/rate-limit'
import { markdownToSafeHtml } from '@/lib/markdown'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MAX_BYTES = 1024 * 1024 // 1 MB is generous for a single chapter/lesson
const EXTENSIONS = /\.(md|markdown)$/i
const MIMES = new Set(['text/markdown', 'text/x-markdown', 'text/plain', 'application/octet-stream', ''])

/**
 * Parse and sanitise an uploaded .md file WITHOUT writing to the database.
 * Used by both book chapters and course lessons (text mode). The editor merges
 * the returned markdown + cached HTML into its form and persists through the
 * normal CMS save (explicit user action).
 */
export async function POST(req: Request) {
  // Allow staff who can manage either books or lessons to import markdown.
  const admin = await requireAdminPermission(PERMISSIONS.BOOKS_MANAGE)
    ?? await requireAdminPermission(PERMISSIONS.LESSONS_MANAGE)
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const limit = rateLimit(`markdown:${admin.uid}`, { limit: 30, windowMs: 60_000 })
  if (!limit.allowed) return NextResponse.json({ error: 'Too many uploads. Try again shortly.' }, { status: 429 })

  const declared = Number(req.headers.get('content-length') ?? 0)
  if (declared > MAX_BYTES + 8192) {
    return NextResponse.json({ error: 'File is too large (maximum 1 MB).' }, { status: 413 })
  }

  let form: FormData
  try { form = await req.formData() } catch {
    return NextResponse.json({ error: 'Invalid multipart payload.' }, { status: 400 })
  }
  const file = form.get('file')
  if (!(file instanceof File)) return NextResponse.json({ error: 'Choose a .md file to upload.' }, { status: 400 })

  // Never trust the extension or MIME alone, but reject obvious mismatches
  // before reading the bytes.
  if (!EXTENSIONS.test(file.name) || !MIMES.has(file.type)) {
    return NextResponse.json({ error: 'Only Markdown (.md or .markdown) files are accepted.' }, { status: 415 })
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: 'File is too large (maximum 1 MB).' }, { status: 413 })
  }

  const bytes = new Uint8Array(await file.arrayBuffer())
  if (bytes.includes(0)) return NextResponse.json({ error: 'The file contains binary data.' }, { status: 415 })
  let markdown: string
  try {
    markdown = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    return NextResponse.json({ error: 'The file must be valid UTF-8 text.' }, { status: 415 })
  }
  // Reject control characters without a lint-hostile control-character regex.
  const hasControl = [...markdown].some((ch) => {
    const code = ch.charCodeAt(0)
    return code <= 8 || code === 11 || code === 12 || (code >= 14 && code <= 31)
  })
  if (hasControl) {
    return NextResponse.json({ error: 'The file contains unsupported control characters.' }, { status: 415 })
  }
  if (!markdown.trim()) return NextResponse.json({ error: 'The Markdown file is empty.' }, { status: 400 })

  const heading = markdown.match(/^#\s+(.+)$/m)?.[1]?.trim()
  const title = (heading || file.name.replace(EXTENSIONS, '').replace(/[-_]+/g, ' ')).slice(0, 200)

  return NextResponse.json(
    { filename: file.name, title, markdown, html: markdownToSafeHtml(markdown), size: file.size },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}
