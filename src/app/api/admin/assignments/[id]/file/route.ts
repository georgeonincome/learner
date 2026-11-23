import { NextResponse } from 'next/server'
import fs from 'node:fs'
import path from 'node:path'
import { requireAdminPermission } from '@/lib/admin-guard'
import { PERMISSIONS } from '@/lib/rbac'
import { query } from '@/lib/turso'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** Staff-only download of a file attached to an assignment submission. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdminPermission(PERMISSIONS.LESSONS_MANAGE)
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { id } = await params
  const subs = await query<{ file_media_id: string | null }>(
    'SELECT file_media_id FROM assignment_submissions WHERE id = ? LIMIT 1', [id],
  )
  if (!subs[0]?.file_media_id) return NextResponse.json({ error: 'No attachment' }, { status: 404 })
  const media = await query<{ driver: string; url: string; filename: string; mime: string }>(
    'SELECT driver, url, filename, mime FROM media WHERE id = ? LIMIT 1', [subs[0].file_media_id],
  )
  const row = media[0]
  if (!row) return NextResponse.json({ error: 'File not found' }, { status: 404 })
  if (row.driver === 'cloudinary' || /^https?:\/\//.test(row.url)) return NextResponse.redirect(row.url)

  const dir = path.resolve(process.cwd(), 'public', 'media')
  const file = path.resolve(dir, path.basename(row.url))
  if (!file.startsWith(dir + path.sep) || !fs.existsSync(file)) {
    return NextResponse.json({ error: 'File not found' }, { status: 404 })
  }
  return new NextResponse(new Uint8Array(fs.readFileSync(file)), {
    headers: {
      'Content-Type': row.mime || 'application/octet-stream',
      'Content-Disposition': `attachment; filename="${row.filename.replace(/"/g, '')}"`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
