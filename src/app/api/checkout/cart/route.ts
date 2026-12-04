import { NextRequest, NextResponse } from 'next/server'
import { getVerifiedUserId } from '@/lib/session'
import { getCart, removeOwnedCartItems } from '@/lib/cart'
import { createCartCheckout, grantFreeCartItems } from '@/lib/commerce'
import { rateLimit } from '@/lib/rate-limit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * Checkout the whole cart. Free items are granted immediately; paid items go
 * through a single Flutterwave hosted checkout. Amounts are re-resolved here.
 */
export async function POST(req: NextRequest) {
  const uid = await getVerifiedUserId()
  if (!uid) return NextResponse.json({ error: 'Sign in and verify your email to check out.' }, { status: 401 })
  const limit = rateLimit(`cartcheckout:${uid}`, { limit: 12, windowMs: 60_000 })
  if (!limit.allowed) return NextResponse.json({ error: 'Too many checkout attempts. Try again shortly.' }, { status: 429 })

  const cart = await getCart(`uid:${uid}`)
  if (!cart.items.length) return NextResponse.json({ error: 'Your cart is empty.' }, { status: 400 })
  const body = await req.json().catch(() => ({}))

  // Items already owned can never be charged or re-claimed — drop them first.
  const removedOwned = await removeOwnedCartItems(`uid:${uid}`)
  const claimed = await grantFreeCartItems(uid)
  const remaining = await getCart(`uid:${uid}`)
  if (!remaining.items.length) {
    return NextResponse.json({ ok: true, claimed, removedOwned, redirect: '/dashboard/courses' })
  }

  try {
    const result = await createCartCheckout({
      uid,
      ...(body.email ? { email: String(body.email) } : {}),
      ...(body.name ? { name: String(body.name) } : {}),
      ...(body.phone ? { phone: String(body.phone) } : {}),
    })
    return NextResponse.json({ ...result, claimed })
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Could not start checkout' }, { status: 400 })
  }
}
