import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getUserByEmail, createPasswordResetToken } from '@/lib/auth'
import { sendEmail, canExposeDevMailTokens } from '@/lib/email'
import { rateLimit, clientKey } from '@/lib/rate-limit'
import { NextRequest } from 'next/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  const limit = rateLimit(`resetreq:${await clientKey(req)}`, { limit: 8, windowMs: 60_000 })
  if (!limit.allowed) return NextResponse.json({ error: 'Too many attempts' }, { status: 429 })
  const body = z.object({ email: z.string().email() }).safeParse(await req.json().catch(() => null))
  if (!body.success) return NextResponse.json({ error: 'Enter a valid email' }, { status: 400 })
  const user = await getUserByEmail(body.data.email)
  // Always return OK to avoid leaking account existence.
  if (!user) return NextResponse.json({ ok: true })
  const token = await createPasswordResetToken(user.id)
  const url = `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/reset-password?token=${token}`
  let devResetToken: string | undefined
  await sendEmail({
    to: user.email, subject: 'Reset your SavvyPro password',
    html: `<p>Reset your password: <a href="${url}">${url}</a></p><p>This link expires in 1 hour.</p>`,
    template: 'password-reset',
  })
  if (canExposeDevMailTokens()) devResetToken = token
  return NextResponse.json({ ok: true, devResetToken })
}
