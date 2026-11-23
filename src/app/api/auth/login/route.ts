import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { authenticate, createSession, toPublicUser, getUserByEmail } from '@/lib/auth'
import { SESSION_COOKIE_NAME, SESSION_COOKIE_MAX_AGE, REMEMBER_COOKIE_MAX_AGE } from '@/lib/auth-constants'
import { rateLimit, clientKey } from '@/lib/rate-limit'
import { recordLogin } from '@/lib/security'
import { mergeGuestCart, CART_COOKIE } from '@/lib/cart'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  remember: z.boolean().optional(),
})

export async function POST(req: NextRequest) {
  const key = await clientKey(req)
  const limit = rateLimit(`login:${key}`, { limit: 15, windowMs: 60_000 })
  if (!limit.allowed) return NextResponse.json({ error: 'Too many login attempts. Try again shortly.' }, { status: 429 })
  const parsed = schema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Enter a valid email and password.' }, { status: 400 })

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? null
  const ua = req.headers.get('user-agent')
  const user = await authenticate(parsed.data.email, parsed.data.password)
  if (!user) {
    const known = await getUserByEmail(parsed.data.email)
    if (known) void recordLogin(known.id, ip, ua, false)
    return NextResponse.json({ error: 'Incorrect email or password.' }, { status: 401 })
  }

  const remember = parsed.data.remember === true
  const token = await createSession(user.id, remember)
  // Carry an anonymous cart into the signed-in account.
  void mergeGuestCart(user.id, req.cookies.get(CART_COOKIE)?.value)
  const maxAge = remember ? REMEMBER_COOKIE_MAX_AGE : SESSION_COOKIE_MAX_AGE
  const res = NextResponse.json({ user: toPublicUser(user) })
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge,
  })
  void recordLogin(user.id, ip, ua, true)
  return res
}
