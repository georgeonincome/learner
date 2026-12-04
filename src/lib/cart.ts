import { query, getTursoClient } from '@/lib/turso'
import { getProductOwnership } from '@/lib/ownership'

/**
 * Cart service. Cart items live in Turso (`cart_items`) keyed by an authenticated
 * user id or a persistent anonymous cookie token. Product details and prices are
 * ALWAYS resolved server-side from the CMS tables — the client never supplies
 * titles or amounts.
 */

export const CART_COOKIE = 'lena_cart'
export const CART_TYPES = ['course', 'book', 'program', 'membership', 'product'] as const
export type CartType = (typeof CART_TYPES)[number]

export interface CartItemView {
  id: string
  productType: CartType
  productId: number
  quantity: number
  title: string
  slug: string
  description: string
  image: string | null
  price: number
  currency: string
  priceType: string
  lineTotal: number
  href: string
  free: boolean
  available: boolean
  /** True when this is a pay-what-you-want item. */
  pwyp: boolean
  /** The signed-in user already owns this product. */
  owned: boolean
  /** Configured floor for a pay-what-you-want item. */
  minAmount: number
  /** Suggested amount for a pay-what-you-want item. */
  suggestedAmount: number
}

export interface CartView {
  items: CartItemView[]
  count: number
  subtotal: number
  currency: string
}

type RawItem = { id: string; user_key: string; product_type: string; product_id: number; quantity: number; custom_amount: number | null }

function isCartType(v: string): v is CartType {
  return (CART_TYPES as readonly string[]).includes(v)
}

export async function getCart(key: string): Promise<CartView> {
  const rows = await query<RawItem>(
    'SELECT id, user_key, product_type, product_id, quantity, custom_amount FROM cart_items WHERE user_key = ? ORDER BY created_at',
    [key],
  )
  const items: CartItemView[] = []
  const cartUid = key.startsWith('uid:') ? key.slice(4) : null
  for (const row of rows) {
    if (!isCartType(row.product_type)) continue
    const resolved = await resolveProduct(row.product_type, row.product_id)
    if (!resolved) continue
    const price = await resolvePrice(row.product_type, row.product_id, resolved.currency)
    const currency = price?.currency ?? resolved.currency ?? 'USD'
    const priceType = price?.priceType ?? 'ONE_TIME'
    const suggested = price?.price ?? 0
    const minAmount = price?.minAmount ?? 0
    const pwyp = priceType === 'PWYW'
    // Pay-what-you-want items use the shopper's chosen amount (falling back to
    // the suggested amount); fixed/free items use the resolved price.
    const amount = pwyp && row.custom_amount != null ? Number(row.custom_amount) : suggested
    const free = priceType === 'FREE' || amount <= 0
    const owned = cartUid ? (await getProductOwnership(cartUid, row.product_type, row.product_id)).owned : false
    items.push({
      id: row.id,
      productType: row.product_type,
      productId: row.product_id,
      quantity: row.quantity,
      title: resolved.title,
      slug: resolved.slug,
      description: resolved.description,
      image: resolved.image,
      price: amount,
      currency,
      priceType,
      lineTotal: Math.round(amount * row.quantity * 100) / 100,
      href: resolved.href,
      free,
      available: resolved.available,
      pwyp,
      owned,
      minAmount,
      suggestedAmount: suggested,
    })
  }
  const currency = items.find((i) => !i.free)?.currency ?? items[0]?.currency ?? 'USD'
  return {
    items,
    count: items.reduce((n, i) => n + i.quantity, 0),
    subtotal: Math.round(items.filter((i) => i.currency === currency).reduce((s, i) => s + i.lineTotal, 0) * 100) / 100,
    currency,
  }
}

async function resolveProduct(type: CartType, id: number): Promise<{
  title: string; slug: string; description: string; image: string | null; href: string; currency: string; available: boolean
} | null> {
  const table = type === 'course' ? 'courses' : type === 'book' ? 'books' : type === 'program' ? 'programs' : type === 'membership' ? 'membership_tiers' : 'products'
  try {
    const rows = await query<any>(`SELECT * FROM ${table} WHERE id = ? LIMIT 1`, [id])
    const row = rows[0]
    if (!row) return null
    const title = String(row.title ?? row.name ?? `${type} #${id}`)
    const slug = String(row.slug ?? id)
    const description = String(row.short_description ?? row.description ?? '')
    const mediaId = row.cover_media_id
    let image: string | null = null
    if (mediaId) {
      const media = await query<{ url: string }>('SELECT url FROM media WHERE id = ? LIMIT 1', [mediaId])
      image = media[0]?.url ?? null
    }
    const href = type === 'book' ? `/read/${slug}` : type === 'course' ? `/course-detail/${slug}/${id}` : `/${type === 'membership' ? 'membership' : 'products'}`
    return { title, slug, description, image, href, currency: String(row.currency ?? 'USD'), available: String(row.status ?? 'published') === 'published' }
  } catch {
    return null
  }
}

async function resolvePrice(type: CartType, id: number, fallbackCurrency: string): Promise<{ price: number; currency: string; priceType: string; minAmount: number } | null> {
  try {
    const rows = await query<{ price: number; currency: string; price_type: string; is_default: number; min_price: number | null }>(
      'SELECT price, currency, price_type, is_default, min_price FROM prices WHERE entity_type = ? AND entity_id = ? ORDER BY is_default DESC, currency',
      [type, id],
    )
    if (!rows.length) return null
    const p = rows.find((r) => r.currency.toUpperCase() === fallbackCurrency.toUpperCase()) ?? rows[0]!
    return { price: Number(p.price), currency: p.currency, priceType: p.price_type, minAmount: Number(p.min_price ?? 0) }
  } catch {
    return null
  }
}

/** Validate that a product exists before accepting it into the cart. */
export async function productExists(type: CartType, id: number): Promise<boolean> {
  const table = type === 'course' ? 'courses' : type === 'book' ? 'books' : type === 'program' ? 'programs' : type === 'membership' ? 'membership_tiers' : 'products'
  try {
    const rows = await query<{ n: number }>(`SELECT COUNT(*) n FROM ${table} WHERE id = ? AND deleted_at IS NULL`, [id])
    return Number(rows[0]?.n ?? 0) > 0
  } catch {
    // Some legacy tables have no deleted_at column.
    try {
      const rows = await query<{ n: number }>(`SELECT COUNT(*) n FROM ${table} WHERE id = ?`, [id])
      return Number(rows[0]?.n ?? 0) > 0
    } catch { return false }
  }
}

export async function addItem(key: string, type: CartType, id: number, quantity = 1): Promise<void> {
  const q = Math.max(1, Math.min(20, quantity))
  await getTursoClient().execute({ sql: 'DELETE FROM cart_items WHERE user_key = ? AND product_type = ? AND product_id = ?', args: [key, type, id] })
  await getTursoClient().execute({
    sql: 'INSERT INTO cart_items (id, user_key, product_type, product_id, quantity) VALUES (?,?,?,?,?)',
    args: [`cart_${crypto.randomUUID()}`, key, type, id, q],
  })
}

export async function setQuantity(key: string, itemId: string, quantity: number): Promise<void> {
  if (quantity <= 0) {
    await getTursoClient().execute({ sql: 'DELETE FROM cart_items WHERE user_key = ? AND id = ?', args: [key, itemId] })
    return
  }
  await getTursoClient().execute({
    sql: 'UPDATE cart_items SET quantity = ? WHERE user_key = ? AND id = ?',
    args: [Math.min(20, quantity), key, itemId],
  })
}

export async function removeItem(key: string, itemId: string): Promise<void> {
  await getTursoClient().execute({ sql: 'DELETE FROM cart_items WHERE user_key = ? AND id = ?', args: [key, itemId] })
}

/** Set the chosen pay-what-you-want amount for a cart item (major units). */
export async function setCustomAmount(key: string, itemId: string, amount: number | null): Promise<void> {
  await getTursoClient().execute({
    sql: 'UPDATE cart_items SET custom_amount = ? WHERE user_key = ? AND id = ?',
    args: [amount == null || !Number.isFinite(amount) ? null : Math.max(0, Math.round(amount * 100) / 100), key, itemId],
  })
}

export async function removeProductItems(
  key: string,
  items: Array<{ productType: string; productId: number }>,
): Promise<void> {
  // Match on BOTH type and id. Removing a free book with id N must not also
  // remove an unrelated course with the same numeric id.
  for (const item of items) {
    await getTursoClient().execute({
      sql: 'DELETE FROM cart_items WHERE user_key = ? AND product_id = ? AND product_type = ?',
      args: [key, item.productId, item.productType],
    })
  }
}

export async function clearCart(key: string): Promise<void> {
  await getTursoClient().execute({ sql: 'DELETE FROM cart_items WHERE user_key = ?', args: [key] })
}

/** Drop items the signed-in user already owns so checkout cannot charge them twice. */
export async function removeOwnedCartItems(key: string): Promise<number> {
  const cart = await getCart(key)
  let removed = 0
  for (const item of cart.items) {
    if (!item.owned) continue
    await removeItem(key, item.id)
    removed++
  }
  return removed
}

/** Move an anonymous cart into the user's cart at sign-in. */
export async function mergeGuestCart(uid: string, guestToken?: string | null): Promise<void> {
  if (!guestToken) return
  const guestKey = `guest:${guestToken}`
  const userKey = `uid:${uid}`
  const rows = await query<RawItem>('SELECT product_type, product_id, quantity, custom_amount FROM cart_items WHERE user_key = ?', [guestKey])
  for (const row of rows) {
    if (!isCartType(row.product_type)) continue
    await addItem(userKey, row.product_type, row.product_id, row.quantity)
    if (row.custom_amount != null) {
      // Carry the chosen pay-what-you-want amount across to the user's cart.
      const items = await query<{ id: string }>(
        'SELECT id FROM cart_items WHERE user_key = ? AND product_type = ? AND product_id = ? LIMIT 1',
        [userKey, row.product_type, row.product_id],
      )
      if (items[0]) await setCustomAmount(userKey, items[0].id, Number(row.custom_amount))
    }
  }
  await clearCart(guestKey)
}
