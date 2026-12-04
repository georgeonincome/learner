import { NextResponse } from 'next/server'
import { getVerifiedUserId } from '@/lib/session'
import { rateLimit } from '@/lib/rate-limit'
import { query } from '@/lib/turso'
import { getUserById } from '@/lib/auth'
import { sendEmail, templates } from '@/lib/email'
import { notifyFromTemplate } from '@/lib/notifications'
import { getProductOwnership, dashboardHref } from '@/lib/ownership'
import crypto from 'node:crypto'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** Claim a free book/product (no payment step); mirrors webhook fulfilment. */
export async function POST(req: Request) {
  const uid = await getVerifiedUserId()
  if (!uid) return NextResponse.json({ error: 'Sign in and verify your email to claim this item.' }, { status: 401 })
  const limit = rateLimit(`claim:${uid}`, { limit: 20, windowMs: 60_000 })
  if (!limit.allowed) return NextResponse.json({ error: 'Too many attempts' }, { status: 429 })
  const body = await req.json().catch(() => ({}))
  const entityType = String(body.entityType ?? '')
  const entityId = Number(body.entityId)
  if (!['book', 'product'].includes(entityType) || !Number.isInteger(entityId) || entityId <= 0) {
    return NextResponse.json({ error: 'Invalid item' }, { status: 400 })
  }
  // Confirm the entity is actually free before granting. A pay-what-you-want
  // item with a $0 floor may be claimed for free; with a positive floor it may not.
  const prices = await query<{ price: number; price_type: string; min_price: number | null }>(
    'SELECT price, price_type, min_price FROM prices WHERE entity_type = ? AND entity_id = ?',
    [entityType, entityId],
  )
  const isFree = prices.length === 0 || prices.every((p) =>
    Number(p.price) <= 0 || p.price_type === 'FREE' || (p.price_type === 'PWYW' && Number(p.min_price ?? 0) <= 0))
  if (!isFree) return NextResponse.json({ error: 'This item requires payment.' }, { status: 402 })
  const ownership = await getProductOwnership(uid, entityType as 'book' | 'product', entityId)
  if (ownership.owned) {
    return NextResponse.json({ ok: true, alreadyOwned: true, dashboard: dashboardHref(entityType as 'book' | 'product') })
  }

  await query(
    `INSERT OR IGNORE INTO access_grants (id, auth_user_id, entity_type, entity_id, order_id) VALUES (?, ?, ?, ?, NULL)`,
    [`grant_${crypto.randomUUID()}`, uid, entityType, entityId],
  )

  // Best-effort confirmation (email + in-app). A delivery problem must never
  // fail the claim itself.
  try {
    const table = entityType === 'book' ? 'books' : 'products'
    const titleRows = await query<{ title: string; name: string }>(`SELECT title, name FROM ${table} WHERE id = ? LIMIT 1`, [entityId])
    const itemTitle = String(titleRows[0]?.title ?? titleRows[0]?.name ?? 'your item')
    const user = await getUserById(uid)
    const name = user?.full_name || user?.display_name || (user?.email ? user.email.split('@')[0] : '') || 'there'
    await notifyFromTemplate('free_claim', uid, { name, item: itemTitle })
    if (user?.email) {
      await sendEmail({ to: user.email, ...templates.free_claim(name, itemTitle) })
    }
  } catch { /* non-fatal */ }

  return NextResponse.json({ ok: true })
}