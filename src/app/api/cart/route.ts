import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { getCurrentUserId } from '@/lib/session'
import { rateLimit, clientKey } from '@/lib/rate-limit'
import {
  CART_COOKIE, CART_TYPES, getCart, addItem, setQuantity, removeItem, clearCart, productExists, type CartType,
} from '@/lib/cart'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

interface CartKey { key: string; token: string | null; isNew: boolean }

async function cartKey(): Promise<CartKey> {
  const uid = await getCurrentUserId()
  if (uid) return { key: `uid:${uid}`, token: null, isNew: false }
  const jar = await cookies()
  const existing = jar.get(CART_COOKIE)?.value
  // The token must be generated BEFORE it is used as the storage key; otherwise
  // a fresh cookie points at a different key and the cart appears empty.
  const token = existing ?? crypto.randomUUID()
  return { key: `guest:${token}`, token, isNew: !existing }
}

function ensureGuestCookie(res: NextResponse, resolved: CartKey) {
  if (!resolved.isNew || !resolved.token) return res
  res.cookies.set(CART_COOKIE, resolved.token, {
    httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 30,
  })
  return res
}

/** Enriched cart (server-resolved titles, images and prices). */
export async function GET() {
  const resolved = await cartKey()
  const cart = await getCart(resolved.key)
  return ensureGuestCookie(NextResponse.json(cart), resolved)
}

/** Add a validated product to the cart. */
export async function POST(req: NextRequest) {
  const resolved = await cartKey()
  const key = resolved.key
  const limit = rateLimit(`cart:${await clientKey(req)}`, { limit: 60, windowMs: 60_000 })
  if (!limit.allowed) return NextResponse.json({ error: 'Too many updates. Try again shortly.' }, { status: 429 })
  const body = await req.json().catch(() => ({}))
  const productType = String(body.productType ?? '')
  const productId = Number(body.productId)
  if (!CART_TYPES.includes(productType as CartType) || !Number.isInteger(productId) || productId <= 0) {
    return NextResponse.json({ error: 'Invalid cart item' }, { status: 400 })
  }
  if (!(await productExists(productType as CartType, productId))) {
    return NextResponse.json({ error: 'This product is not available.' }, { status: 404 })
  }
  await addItem(key, productType as CartType, productId, Number(body.quantity ?? 1))
  const cart = await getCart(key)
  return ensureGuestCookie(NextResponse.json(cart, { status: 201 }), resolved)
}

/** Change the quantity of a cart item (0 removes it). */
export async function PATCH(req: NextRequest) {
  const { key } = await cartKey()
  const body = await req.json().catch(() => ({}))
  const itemId = String(body.itemId ?? '')
  if (!itemId) return NextResponse.json({ error: 'itemId required' }, { status: 400 })
  await setQuantity(key, itemId, Math.floor(Number(body.quantity ?? 0)))
  return NextResponse.json(await getCart(key))
}

export async function DELETE(req: NextRequest) {
  const { key } = await cartKey()
  const params = new URL(req.url).searchParams
  const itemId = params.get('itemId')
  if (itemId) await removeItem(key, itemId)
  else await clearCart(key)
  return NextResponse.json(await getCart(key))
}
