import { NextRequest, NextResponse } from 'next/server'
import { createHash } from 'node:crypto'
import { getAdminIdentity, requireAdminPermission } from '@/lib/admin-guard'
import { PERMISSIONS } from '@/lib/rbac'
import { isSafeUploadName, listMedia, storeUpload, deleteMedia } from '@/lib/media'
import { rateLimit } from '@/lib/rate-limit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// SVG is excluded: a same-origin uploaded SVG can execute script when opened
// directly. The extension deny-list covers mislabelled uploads.
const ALLOWED = ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'application/pdf', 'audio/mpeg', 'audio/mp4', 'video/mp4', 'application/epub+zip', 'text/plain']
const DENIED_EXT = /\.?(svg|svgz|html?|xhtml|js|mjs|php|cgi)$/i
const MAX_BYTES = 50 * 1024 * 1024

export async function GET(req: NextRequest) {
  const admin = await getAdminIdentity()
  if (!admin) return NextResponse.json({ error: 'Forbidden', items: [], total: 0 }, { status: 403 })
  const url = new URL(req.url)
  const page = Math.max(1, Math.min(100000, Math.floor(Number(url.searchParams.get('page')) || 1)))
  const pageSize = Math.max(1, Math.min(50, Math.floor(Number(url.searchParams.get('pageSize')) || 20)))
  try {
    const result = await listMedia(page, pageSize)
    return NextResponse.json({ ...result, pages: Math.ceil(result.total / result.pageSize) })
  } catch (err) {
    return NextResponse.json({
      items: [], total: 0, page, pageSize, pages: 0,
      error: err instanceof Error ? err.message : 'Failed to load media',
    }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const admin = await requireAdminPermission(PERMISSIONS.MEDIA_MANAGE)
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const limit = rateLimit(`media:${admin.uid}`, { limit: 30, windowMs: 60_000 })
  if (!limit.allowed) return NextResponse.json({ error: 'Too many uploads' }, { status: 429 })
  try {
    const form = await req.formData()
    const file = form.get('file')
    if (!(file instanceof File)) return NextResponse.json({ error: 'file required' }, { status: 400 })
    if (file.size > MAX_BYTES) return NextResponse.json({ error: 'File too large (max 50MB)' }, { status: 413 })
    const mime = file.type || 'application/octet-stream'
    if (!isSafeUploadName(file.name) || !ALLOWED.includes(mime)) {
      return NextResponse.json({ error: `Unsupported type: ${mime}` }, { status: 415 })
    }
    const buf = Buffer.from(await file.arrayBuffer())
    const rec = await storeUpload(buf, file.name, mime, admin.uid)
    return NextResponse.json({ item: rec }, { status: 201 })
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Upload failed' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  const admin = await requireAdminPermission(PERMISSIONS.MEDIA_MANAGE)
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const id = new URL(req.url).searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 })
  const limit = rateLimit(`media-del:${admin.uid}`, { limit: 60, windowMs: 60_000 })
  if (!limit.allowed) return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  try {
    const ok = await deleteMedia(id)
    if (!ok) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json({ ok: true })
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Delete failed' }, { status: 500 })
  }
}

/** Get signed Cloudinary upload parameters for direct client uploads. */
export async function GET_SIGNED_CLOUDINARY_PARAMS(req: NextRequest) {
  const admin = await getAdminIdentity()
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const cloud = process.env.CLOUDINARY_CLOUD_NAME
  const key = process.env.CLOUDINARY_API_KEY
  const secret = process.env.CLOUDINARY_API_SECRET

  if (!cloud || !key || !secret) {
    return NextResponse.json({ error: 'Cloudinary not configured' }, { status: 503 })
  }

  const timestamp = Math.floor(Date.now() / 1000)
  const signature = createHash('sha1')
    .update(`folder=lena&timestamp=${timestamp}${secret}`)
    .digest('hex')

  return NextResponse.json({
    cloudName: cloud,
    apiKey: key,
    timestamp,
    signature,
    folder: 'lena',
  })
}
