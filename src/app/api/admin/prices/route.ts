import { NextRequest, NextResponse } from 'next/server'
import { query, getTursoClient } from '@/lib/turso'
import { requireAdminPermission } from '@/lib/admin-guard'
import { PERMISSIONS, type Permission } from '@/lib/rbac'
import { z } from 'zod'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function permissionFor(entityType: string): Permission {
  if (entityType === 'book' || entityType === 'product') return PERMISSIONS.BOOKS_MANAGE
  if (entityType === 'membership') return PERMISSIONS.MEMBERSHIPS_MANAGE
  return PERMISSIONS.COURSES_MANAGE
}

const schema = z.object({
  id: z.number().int().optional(),
  entityType: z.enum(['course', 'book', 'program', 'membership', 'product', 'community']),
  entityId: z.number().int(),
  currency: z.string().min(3).max(3).transform((s) => s.toUpperCase()),
  price: z.number().min(0),
  strikeThrough: z.number().min(0).nullable().optional(),
  priceType: z.enum(['ONE_TIME', 'FREE', 'RECURRING', 'PWYW']).optional(),
  minPrice: z.number().min(0).nullable().optional(),
  interval: z.string().max(20).nullable().optional(),
  isDefault: z.number().int().min(0).max(1).optional(),
})

/** Prices are the single source of truth for checkout — admins must manage them. */
export async function GET(req: NextRequest) {
  const url = new URL(req.url)
  const entityType = url.searchParams.get('entityType') ?? ''
  const entityId = url.searchParams.get('entityId') ?? ''
  const guard = await requireAdminPermission(entityType ? permissionFor(entityType) : PERMISSIONS.COURSES_MANAGE)
  if (!guard) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const where: string[] = []
  const args: (string | number)[] = []
  if (entityType) { where.push('entity_type = ?'); args.push(entityType) }
  if (entityId) { where.push('entity_id = ?'); args.push(Number(entityId)) }
  const rows = await query<any>(
    `SELECT id, entity_type, entity_id, currency, price, strike_through, price_type, min_price, interval, is_default
       FROM prices ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
      ORDER BY entity_type, entity_id, currency LIMIT 500`, args,
  )
  return NextResponse.json({ prices: rows })
}

export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
  const guard = await requireAdminPermission(permissionFor(parsed.data.entityType))
  if (!guard) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const d = parsed.data
  if (d.id) {
    await getTursoClient().execute({
      sql: `UPDATE prices SET currency=?, price=?, strike_through=?, price_type=?, min_price=?, interval=?, is_default=? WHERE id=?`,
      args: [d.currency, d.price, d.strikeThrough ?? null, d.priceType ?? 'ONE_TIME', d.minPrice ?? 0, d.interval ?? null, d.isDefault ?? 1, d.id],
    })
    return NextResponse.json({ ok: true, id: d.id })
  }
  const res = await getTursoClient().execute({
    sql: `INSERT INTO prices (entity_type, entity_id, currency, price, strike_through, price_type, min_price, interval, is_default, tiers)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, '[]')`,
    args: [d.entityType, d.entityId, d.currency, d.price, d.strikeThrough ?? null, d.priceType ?? 'ONE_TIME', d.minPrice ?? 0, d.interval ?? null, d.isDefault ?? 1],
  })
  return NextResponse.json({ ok: true, id: Number(res.lastInsertRowid) }, { status: 201 })
}

export async function DELETE(req: NextRequest) {
  const url = new URL(req.url)
  const id = Number(url.searchParams.get('id'))
  if (!Number.isFinite(id)) return NextResponse.json({ error: 'id required' }, { status: 400 })
  const rows = await query<{ entity_type: string }>('SELECT entity_type FROM prices WHERE id = ? LIMIT 1', [id])
  if (!rows[0]) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  const guard = await requireAdminPermission(permissionFor(rows[0].entity_type))
  if (!guard) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  await getTursoClient().execute({ sql: 'DELETE FROM prices WHERE id = ?', args: [id] })
  return NextResponse.json({ ok: true })
}
