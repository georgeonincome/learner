import crypto from 'node:crypto'
import { query, getTursoClient } from '@/lib/turso'
import { getPrices } from '@/lib/content'
import { getCart, clearCart } from '@/lib/cart'
import { getUserById } from '@/lib/auth'
import { sendEmail, templates } from '@/lib/email'
import { getFlutterwaveConfig, getBaseUrl, initializePayment, refundTransaction } from '@/lib/flutterwave'
import { grantEntitlement, revokeEntitlement, assignTierEntitlements, type ResourceType } from '@/lib/entitlements'
import { notifyFromTemplate } from '@/lib/notifications'
import { validatePwypAmount } from '@/lib/pricing'
import { getProductOwnership } from '@/lib/ownership'
import { logAudit } from '@/lib/rbac'

/**
 * Commerce engine. Prices are ALWAYS resolved server-side from the `prices`
 * table — the client never supplies an amount. A pending order is written
 * before the Flutterwave payment is initialised; the webhook fulfils it by
 * tx_ref (the order id), never by client data. Idempotent throughout.
 */
export type EntityType = 'course' | 'book' | 'program' | 'membership' | 'product' | 'cart'

export interface ResolvedPrice {
  priceId: number
  amount: number
  currency: string
  priceType: string
  interval: string | null
  intervalCount: number | null
  /** Floor for pay-what-you-want (0 = any amount incl. $0). */
  minPrice: number
}

/** Resolve the server-authoritative price for an entity in a currency. */
export async function resolvePrice(entityType: EntityType, entityId: number, currency?: string): Promise<ResolvedPrice | null> {
  const prices = await getPrices(entityType, entityId)
  if (!prices.length) {
    // Membership tiers carry their own pricing columns instead of `prices`
    // rows. Fall back to them so membership checkout actually works.
    if (entityType === 'membership') {
      const tiers = await query<{ price_usd: number; price_zmw: number; interval: string | null }>(
        'SELECT price_usd, price_zmw, interval FROM membership_tiers WHERE id = ? LIMIT 1', [entityId],
      )
      const tier = tiers[0]
      if (!tier) return null
      const wanted = (currency ?? 'USD').toUpperCase()
      const amount = Number(wanted === 'ZMW' ? tier.price_zmw : tier.price_usd)
      return { priceId: 0, amount, currency: wanted, priceType: 'RECURRING', interval: tier.interval ?? 'month', intervalCount: 1, minPrice: 0 }
    }
    return null
  }
  const want = (currency ?? '').toUpperCase()
  const row = prices.find((p) => p.currency.toUpperCase() === want) ?? prices.find((p) => p.is_default) ?? prices[0]
  if (!row) return null
  return {
    priceId: row.id,
    amount: Number(row.price),
    currency: row.currency.toUpperCase(),
    priceType: row.price_type,
    interval: row.interval,
    intervalCount: row.interval_count,
    minPrice: Number((row as any).min_price ?? 0),
  }
}

async function applyCoupon(code: string | undefined, amount: number): Promise<{ amount: number; code: string | null }> {
  if (!code) return { amount, code: null }
  const rows = await query<any>('SELECT * FROM coupons WHERE code = ? AND active = 1 LIMIT 1', [code])
  const c = rows[0]
  if (!c) return { amount, code: null }
  if (c.expires_at && new Date(c.expires_at) < new Date()) return { amount, code: null }
  if (c.max_redemptions != null && c.redeemed >= c.max_redemptions) return { amount, code: null }
  let next = amount
  if (c.percent_off != null) next = amount * (1 - Number(c.percent_off) / 100)
  else if (c.amount_off != null) next = Math.max(0, amount - Number(c.amount_off))
  return { amount: Math.round(next * 100) / 100, code }
}

export interface CheckoutInput {
  uid: string
  entityType: EntityType
  entityId: number
  currency?: string
  couponCode?: string
  /** Pay-what-you-want amount (major units). Only used when price_type = PWYW. */
  amount?: number
  email?: string
  name?: string
  phone?: string
  successUrl?: string
  cancelUrl?: string
}

export async function createCheckout(input: CheckoutInput): Promise<{ url: string; sessionId: string; orderId: string }> {
  getFlutterwaveConfig() // fail fast when payment gateway is unconfigured
  // Never charge twice: an owned product goes to the dashboard instead.
  const owned = await getProductOwnership(input.uid, input.entityType as 'course' | 'book' | 'program' | 'membership' | 'product', input.entityId)
  if (owned.owned) throw new Error('You already have access to this item. Go to your dashboard instead.')
  const resolved = await resolvePrice(input.entityType, input.entityId, input.currency)
  if (!resolved) throw new Error('This item is not available for purchase.')

  // Resolve the charge. Fixed-price items ignore any client amount (the server
  // is authoritative). Pay-what-you-want items take the shopper's amount,
  // validated server-side against the configured floor.
  let chargeAmount = resolved.amount
  if (resolved.priceType === 'PWYW') {
    if (input.amount == null) throw new Error('Enter the amount you want to pay.')
    const check = validatePwypAmount(input.amount, { minAmount: resolved.minPrice, currency: resolved.currency })
    if (!check.ok) throw new Error(check.error)
    chargeAmount = check.amount
    if (chargeAmount <= 0) {
      throw new Error('Enter an amount greater than zero to check out, or use the free claim for $0.')
    }
  } else if (resolved.amount <= 0) {
    throw new Error('This item is free — enrol instead of checking out.')
  }

  const { amount, code } = await applyCoupon(input.couponCode, chargeAmount)
  // Deterministic idempotency key: a repeated click (or a refreshed checkout
  // tab) cannot create a second pending order / Flutterwave charge for the
  // same user + product.
  const idempotencyKey = `chk_${input.uid}:${input.entityType}:${input.entityId}`
  const pending = await query<{ id: string }>(
    "SELECT id FROM orders WHERE idempotency_key = ? AND status = 'pending' LIMIT 1", [idempotencyKey],
  )
  if (pending.length) {
    throw new Error('You already have a pending checkout for this item. Complete or cancel it before starting another.')
  }
  const orderId = `order_${crypto.randomUUID()}`
  const txRef = `sp_${orderId}`

  await query(
    `INSERT INTO orders (id, auth_user_id, status, total, currency, idempotency_key, coupon_code,
                         entity_type, entity_id, price_id, flutterwave_tx_ref)
     VALUES (?, ?, 'pending', ?, ?, ?, ?, ?, ?, ?, ?)`,
    [orderId, input.uid, Math.round(amount * 100), resolved.currency, idempotencyKey, code,
      input.entityType, input.entityId, resolved.priceId, txRef],
  )
  await query(
    `INSERT INTO order_items (id, order_id, product_type, product_id, price) VALUES (?, ?, ?, ?, ?)`,
    [`item_${crypto.randomUUID()}`, orderId, input.entityType, String(input.entityId), Math.round(amount * 100)],
  )

  const user = await getUserById(input.uid)
  const email = input.email || user?.email || ''
  const name = input.name || user?.full_name || user?.display_name || email.split('@')[0] || 'Learner'
  if (!email) throw new Error('A verified email is required for checkout.')

  let link: string; let reference: string;
  try {
    ({ link, reference } = await initializePayment({
    txRef,
    amount,
    currency: resolved.currency,
    email,
    name,
    phone: input.phone || user?.phone || undefined,
    title: `SavvyPro — ${input.entityType}`,
    description: `Order ${orderId}`,
    redirectUrl: input.successUrl ?? `${getBaseUrl()}/you-have-paid?order=${orderId}`,
    meta: { orderId, uid: input.uid, entityType: input.entityType, entityId: String(input.entityId) },
    }));
  } catch (err) { await failOrder(orderId, 'gateway_init_failed'); throw err }

  await query('UPDATE orders SET payment_reference = ? WHERE id = ?', [reference, orderId])
  return { url: link, sessionId: reference, orderId }
}

/** Mark an order failed/cancelled so a later checkout is not blocked by it. */
export async function failOrder(orderId: string, reason: string): Promise<void> {
  await query(
    `UPDATE orders SET status = 'failed', failure_reason = ?, cancelled_at = CURRENT_TIMESTAMP
      WHERE id = ? AND status = 'pending'`,
    [reason.slice(0, 300), orderId],
  )
}

/**
 * Multi-item checkout used by the cart drawer/page. All prices are re-resolved
 * from the database through the cart service; a single Flutterwave charge is
 * created for the whole cart and each item is fulfilled by the webhook.
 */
export async function createCartCheckout(input: {
  uid: string
  email?: string
  name?: string
  phone?: string
  successUrl?: string
}): Promise<{ url: string; sessionId: string; orderId: string }> {
  getFlutterwaveConfig()
  const cart = await getCart(`uid:${input.uid}`)
  // Pay-what-you-want items must meet their configured floor.
  for (const item of cart.items) {
    if (item.pwyp && !item.free && item.price < item.minAmount) {
      throw new Error(`${item.title}: the minimum amount is ${item.currency} ${item.minAmount.toFixed(2)}.`)
    }
  }
  const payable = cart.items.filter((i) => !i.free && !i.owned && i.available)
  if (!payable.length) throw new Error('There are no paid items in your cart. Free items can be claimed directly.')

  const totalMinor = payable.reduce((sum, i) => sum + Math.round(i.lineTotal * 100), 0)
  const currency = payable[0]?.currency ?? cart.currency ?? 'USD'
  if (payable.some((i) => i.currency !== currency)) {
    throw new Error('Cart items use different currencies. Check out each item separately.')
  }

  // One pending cart checkout per user: repeated submissions must not create
  // duplicate orders or charges.
  const idempotencyKey = `cart_${input.uid}`
  const pending = await query<{ id: string }>(
    "SELECT id FROM orders WHERE idempotency_key = ? AND status = 'pending' LIMIT 1", [idempotencyKey],
  )
  if (pending.length) {
    throw new Error('You already have a pending cart checkout. Complete or cancel it before starting another.')
  }

  const orderId = `order_${crypto.randomUUID()}`
  const txRef = `sp_${orderId}`
  await query(
    `INSERT INTO orders (id, auth_user_id, status, total, currency, idempotency_key, entity_type, flutterwave_tx_ref)
     VALUES (?, ?, 'pending', ?, ?, ?, 'cart', ?)`,
    [orderId, input.uid, totalMinor, currency, idempotencyKey, txRef],
  )
  for (const item of payable) {
    await query(
      `INSERT INTO order_items (id, order_id, product_type, product_id, price) VALUES (?, ?, ?, ?, ?)`,
      [`item_${crypto.randomUUID()}`, orderId, item.productType, item.productId, Math.round(item.lineTotal * 100)],
    )
  }

  const user = await getUserById(input.uid)
  const email = input.email || user?.email || ''
  if (!email) throw new Error('A verified email is required for checkout.')
  let link: string; let reference: string;
  try {
    ({ link, reference } = await initializePayment({
    txRef,
    amount: totalMinor / 100,
    currency,
    email,
    name: input.name || user?.full_name || email.split('@')[0] || 'Learner',
    phone: input.phone || user?.phone || undefined,
    title: 'SavvyPro — Cart checkout',
    description: `${payable.length} item(s)`,
    redirectUrl: input.successUrl ?? `${getBaseUrl()}/you-have-paid?order=${orderId}`,
    meta: { orderId, uid: input.uid, entityType: 'cart' },
    }));
  } catch (err) { await failOrder(orderId, 'gateway_init_failed'); throw err }
  await query('UPDATE orders SET payment_reference = ? WHERE id = ?', [reference, orderId])
  return { url: link, sessionId: reference, orderId }
}

/** Grant a single purchased entity. Safe to call repeatedly. */
async function grantEntity(uid: string, type: string, id: number, orderId: string, transactionId?: string | null): Promise<void> {
  if (type === 'course' || type === 'program') {
    await query(
      `INSERT OR IGNORE INTO enrollments (id, auth_user_id, course_id, status) VALUES (?, ?, ?, 'active')`,
      [`enroll_${crypto.randomUUID()}`, uid, String(id)],
    )
    const courses = await query<any>('SELECT course_type, bundle_course_ids FROM courses WHERE id = ? LIMIT 1', [id])
    const c = courses[0]
    if (c?.course_type === 'BUNDLE') {
      let ids: number[] = []
      try { ids = JSON.parse(c.bundle_course_ids ?? '[]') } catch { ids = [] }
      for (const memberId of ids) {
        await query(
          `INSERT OR IGNORE INTO enrollments (id, auth_user_id, course_id, status) VALUES (?, ?, ?, 'active')`,
          [`enroll_${crypto.randomUUID()}`, uid, String(memberId)],
        )
      }
    }
  } else if (type === 'book' || type === 'product') {
    await query(
      `INSERT OR IGNORE INTO access_grants (id, auth_user_id, entity_type, entity_id, order_id) VALUES (?, ?, ?, ?, ?)`,
      [`grant_${crypto.randomUUID()}`, uid, type, id, orderId],
    )
  } else if (type === 'membership') {
    const tiers = await query<any>('SELECT * FROM membership_tiers WHERE id = ? LIMIT 1', [id])
    const tier = tiers[0]
    const interval = tier?.interval ?? 'month'
    const days = interval === 'year' ? 365 : interval === 'one_time' ? 36500 : 30
    const endsAt = new Date(Date.now() + days * 86400_000).toISOString()
    // Idempotent: a retried webhook must not create a second subscription for
    // the same user + tier.
    await query(
      `INSERT INTO memberships (id, auth_user_id, tier, tier_id, status, starts_at, ends_at, auto_renew, flutterwave_transaction_id)
       SELECT ?, ?, ?, ?, 'active', ?, ?, ?, ?
       WHERE NOT EXISTS (SELECT 1 FROM memberships WHERE auth_user_id = ? AND tier_id = ? AND status = 'active')`,
      [`mem_${crypto.randomUUID()}`, uid, tier?.slug ?? `tier-${id}`, id,
        new Date().toISOString(), endsAt, interval === 'one_time' ? 0 : 1, transactionId ?? null, uid, id],
    )
  }

  if (type === 'course' || type === 'program' || type === 'book' || type === 'product') {
    await grantEntitlement({ uid, entityType: type, entityId: id, source: 'purchase', sourceRef: orderId })
  } else if (type === 'membership') {
    // Tier entitlements expire together with the subscription instead of
    // living forever (the previous `null` end date bypassed expiry entirely).
    const rows = await query<{ ends_at: string }>(
      "SELECT ends_at FROM memberships WHERE auth_user_id = ? AND tier_id = ? AND status = 'active' LIMIT 1", [uid, id],
    )
    await assignTierEntitlements(uid, id, rows[0]?.ends_at ?? null)
  }
}

async function revokeEntity(uid: string, type: string, id: number, orderId: string): Promise<void> {
  if (type === 'course' || type === 'program') {
    await query(`UPDATE enrollments SET status = 'cancelled' WHERE auth_user_id = ? AND course_id = ?`, [uid, String(id)])
  } else if (type === 'book' || type === 'product') {
    await query(`DELETE FROM access_grants WHERE auth_user_id = ? AND entity_type = ? AND entity_id = ? AND order_id = ?`, [uid, type, id, orderId])
  } else if (type === 'membership') {
    await query(`UPDATE memberships SET status = 'cancelled', auto_renew = 0 WHERE auth_user_id = ? AND tier_id = ?`, [uid, id])
  }
  await revokeEntitlement(uid, type as ResourceType, id, 'purchase')
}

/** Claim the free items in a cart without involving the payment gateway. */
export async function grantFreeCartItems(uid: string): Promise<number> {
  const cart = await getCart(`uid:${uid}`)
  const free = cart.items.filter((i) => i.free && !i.owned && i.available)
  for (const item of free) {
    await grantEntity(uid, item.productType, item.productId, `free_${uid}`, null)
  }
  const { removeProductItems } = await import('@/lib/cart')
  await removeProductItems(`uid:${uid}`, free.map((i) => ({ productType: i.productType, productId: i.productId })))
  return free.length
}

/** Fulfil a paid order (including multi-item cart orders). Idempotent. */
export async function fulfillOrder(orderId: string, opts: { transactionId?: string | null } = {}): Promise<void> {
  const rows = await query<any>('SELECT * FROM orders WHERE id = ? LIMIT 1', [orderId])
  const order = rows[0]
  if (!order) throw new Error(`Order ${orderId} not found`)
  if (order.status === 'paid') return
  const uid = order.auth_user_id
  const entityType = order.entity_type as EntityType

  if (entityType === 'cart') {
    const items = await query<{ product_type: string; product_id: number }>(
      'SELECT product_type, product_id FROM order_items WHERE order_id = ?', [orderId],
    )
    for (const item of items) {
      await grantEntity(uid, item.product_type, Number(item.product_id), orderId, opts.transactionId)
    }
    await clearCart(`uid:${uid}`)
  } else {
    await grantEntity(uid, entityType, Number(order.entity_id), orderId, opts.transactionId)
  }

  await query(
    `UPDATE orders SET status = 'paid', paid_at = datetime('now'), flutterwave_transaction_id = ? WHERE id = ?`,
    [opts.transactionId ?? null, orderId],
  )
  if (order.coupon_code) await query('UPDATE coupons SET redeemed = redeemed + 1 WHERE code = ?', [order.coupon_code])
  // Confirmation (in-app + email receipt) is best-effort and centralised here so
  // BOTH the webhook and the browser return path send it exactly once (this
  // function is idempotent — it returns early when the order is already paid).
  try {
    const user = await getUserById(uid)
    const name = user?.full_name || user?.display_name || (user?.email ? user.email.split('@')[0] : '') || 'Learner'
    const itemLabel = entityType === 'cart' ? 'your cart' : entityType
    await notifyFromTemplate('purchase', uid, { name, item: itemLabel })
    if (user?.email) {
      const amount = `${order.currency.toUpperCase()} ${(order.total / 100).toFixed(2)}`
      await sendEmail({ to: user.email, ...templates.receipt(name, orderId, amount) })
    }
    await logAudit(uid, 'order.fulfilled', 'orders', orderId, { entityType, total: order.total })
  } catch { /* non-fatal */ }
}

/** Reverse a refunded order and call the gateway refund API. */
export async function refundOrder(orderId: string): Promise<void> {
  const rows = await query<any>('SELECT * FROM orders WHERE id = ? LIMIT 1', [orderId])
  const order = rows[0]
  if (!order || order.status === 'refunded') return
  // Only a settled order may be refunded; refunding a pending/failed order
  // would revoke entitlements that were never granted.
  if (order.status !== 'paid') throw new Error(`Order ${orderId} is ${order.status}, not paid`)
  const uid = order.auth_user_id
  const entityType = order.entity_type as EntityType

  if (order.flutterwave_transaction_id) {
    // Surface gateway failures instead of silently marking the order refunded:
    // an admin must know that the customer was not actually paid back.
    await refundTransaction(order.flutterwave_transaction_id)
  }
  if (entityType === 'cart') {
    const items = await query<{ product_type: string; product_id: number }>(
      'SELECT product_type, product_id FROM order_items WHERE order_id = ?', [orderId],
    )
    for (const item of items) await revokeEntity(uid, item.product_type, Number(item.product_id), orderId)
  } else {
    await revokeEntity(uid, entityType, Number(order.entity_id), orderId)
  }
  await query(`UPDATE orders SET status = 'refunded' WHERE id = ?`, [orderId])
  try { await logAudit(uid, 'order.refunded', 'orders', orderId, { entityType }) } catch { /* non-fatal */ }
}

/**
 * Reconcile an EXTERNAL refund (initiated in the Flutterwave dashboard).
 * The gateway has already returned the money, so we must NOT call its refund
 * API again — the previous code did, causing a second full refund.
 */
export async function recordExternalRefund(
  orderId: string,
  details: { refundId?: string; amountRefunded?: number } = {},
): Promise<void> {
  const rows = await query<any>('SELECT * FROM orders WHERE id = ? LIMIT 1', [orderId])
  const order = rows[0]
  if (!order || order.status === 'refunded') return
  const entityType = order.entity_type as EntityType
  const uid = order.auth_user_id
  if (entityType === 'cart') {
    const items = await query<{ product_type: string; product_id: number }>(
      'SELECT product_type, product_id FROM order_items WHERE order_id = ?', [orderId],
    )
    for (const item of items) await revokeEntity(uid, item.product_type, Number(item.product_id), orderId)
  } else {
    await revokeEntity(uid, entityType, Number(order.entity_id), orderId)
  }
  await query(
    `UPDATE orders SET status = 'refunded', failure_reason = ? WHERE id = ?`,
    [`external_refund:${details.refundId ?? 'unknown'}:${details.amountRefunded ?? 'full'}`, orderId],
  )
  try { await logAudit(uid, 'order.refund.external', 'orders', orderId, details) } catch { /* non-fatal */ }
}

/** Idempotency claim in Turso (UNIQUE constraint is the arbiter). */
export async function claimEvent(eventId: string): Promise<boolean> {
  const res = await getTursoClient().execute({
    sql: 'INSERT OR IGNORE INTO processed_events (event_id) VALUES (?)',
    args: [eventId],
  })
  return Number(res.rowsAffected ?? 0) > 0
}

/** Release a claimed event so a failed operation can be retried safely. */
export async function releaseEvent(eventId: string): Promise<void> {
  await getTursoClient().execute({
    sql: 'DELETE FROM processed_events WHERE event_id = ?', args: [eventId],
  })
}
