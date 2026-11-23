import { NextRequest, NextResponse } from 'next/server'
import { getAdminIdentity, requireAdminPermission, permissionForEntity } from '@/lib/admin-guard'
import { ENTITIES, createEntity, type Entity } from '@/lib/cms/store'
import { query } from '@/lib/turso'
import { rateLimit } from '@/lib/rate-limit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function entityOf(name: string): Entity | null {
  return (Object.keys(ENTITIES) as Entity[]).includes(name as Entity) ? (name as Entity) : null
}

function paging(url: URL) {
  const page = Math.max(1, Math.min(100000, Math.floor(Number(url.searchParams.get('page')) || 1)))
  // CMS defaults to 50 (top of the allowed range) because CurriculumEditor —
  // an unowned caller — still reads whole chapter/lesson lists with one request.
  const pageSize = Math.max(1, Math.min(50, Math.floor(Number(url.searchParams.get('pageSize')) || 50)))
  return { page, pageSize, offset: (page - 1) * pageSize }
}

/**
 * Paginated list with the same draft/published filter as listEntity() in the
 * CMS store. Kept local to this route so the shared store contract (and its
 * many other callers) stays unchanged while this API gains counts + paging.
 */
async function listPaged(e: Entity, includeDrafts: boolean, page: number, pageSize: number, offset: number) {
  const cfg = ENTITIES[e]
  const where = includeDrafts || !cfg.columns.includes('status') ? '' : "WHERE status = 'published'"
  const countRows = await query<{ n: number }>(`SELECT COUNT(*) AS n FROM ${cfg.table} ${where}`)
  const total = Number(countRows[0]?.n ?? 0)
  const items = await query<any>(
    `SELECT * FROM ${cfg.table} ${where} ORDER BY id DESC LIMIT ? OFFSET ?`,
    [pageSize, offset],
  )
  return { items, total, page, pageSize, pages: Math.ceil(total / pageSize) }
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ entity: string }> }) {
  const admin = await getAdminIdentity()
  if (!admin) return NextResponse.json({ error: 'Forbidden', items: [], total: 0 }, { status: 403 })
  const { entity } = await params
  const e = entityOf(entity)
  if (!e) return NextResponse.json({ error: 'Unknown entity' }, { status: 404 })
  const url = new URL(req.url)
  const drafts = url.searchParams.get('drafts') === '1'
  const { page, pageSize, offset } = paging(url)
  try {
    return NextResponse.json(await listPaged(e, drafts, page, pageSize, offset))
  } catch (err) {
    return NextResponse.json({
      items: [], total: 0, page, pageSize, pages: 0,
      error: err instanceof Error ? err.message : 'Failed to load items',
    }, { status: 500 })
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ entity: string }> }) {
  const { entity } = await params
  const e = entityOf(entity)
  if (!e) return NextResponse.json({ error: 'Unknown entity' }, { status: 404 })
  const admin = await requireAdminPermission(permissionForEntity(entity))
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const limit = rateLimit(`cms:${admin.uid}`, { limit: 60, windowMs: 60_000 })
  if (!limit.allowed) return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  try {
    const body = await req.json()
    const row = await createEntity(e, body, admin.uid)
    return NextResponse.json({ item: row }, { status: 201 })
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Create failed' }, { status: 400 })
  }
}
