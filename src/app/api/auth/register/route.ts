import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { registerUser, createEmailVerificationToken, toPublicUser, markEmailVerified } from '@/lib/auth'
import { sendEmail, canExposeDevMailTokens } from '@/lib/email'
import { rateLimit, clientKey } from '@/lib/rate-limit'
import { getSettings } from '@/lib/settings'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  firstName: z.string().max(80).optional(),
  lastName: z.string().max(80).optional(),
  phone: z.string().max(40).optional(),
})

export async function POST(req: NextRequest) {
  const limit = rateLimit(`register:${await clientKey(req)}`, { limit: 10, windowMs: 60_000 })
  if (!limit.allowed) return NextResponse.json({ error: 'Too many attempts. Try again shortly.' }, { status: 429 })

  // Site settings have a real runtime effect: administrators can close
  // registration, or pause it for maintenance, without a code change.
  // This is a plain server check (no middleware), so administrators can always
  // sign in and turn maintenance mode off from /admin/settings.
  const settings = await getSettings()
  if (settings.maintenanceMode) {
    return NextResponse.json({ error: 'The site is undergoing scheduled maintenance. Please try again shortly.' }, { status: 503 })
  }
  if (!settings.allowRegistration) {
    return NextResponse.json({ error: 'Registration is currently closed.' }, { status: 403 })
  }

  const parsed = schema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Enter a valid email and a password of at least 8 characters.' }, { status: 400 })
  try {
    const user = await registerUser(parsed.data)
    let publicUser = toPublicUser(user)
    if (!settings.emailVerificationRequired) {
      // When verification is NOT required, mark the new account verified at
      // creation so existing verified-email gates still work identically.
      // When it IS required, nothing here changes: the normal token flow runs.
      await markEmailVerified(user.id)
      publicUser = { ...publicUser, emailVerified: true }
    } else {
      const token = await createEmailVerificationToken(user.id)
      const verifyUrl = `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/verify?token=${token}`
      let devVerificationToken: string | undefined
      try {
        await sendEmail({
          to: user.email,
          subject: 'Verify your SavvyPro email',
          html: `<p>Hi ${user.full_name || user.email},</p><p>Verify your email: <a href="${verifyUrl}">${verifyUrl}</a></p>`,
          template: 'email-verification',
        })
      } catch { /* notification failure must not block registration */ }
      // Tokens are only ever exposed on an explicitly configured local dev stack.
      if (canExposeDevMailTokens()) devVerificationToken = token
      return NextResponse.json({ user: publicUser, devVerificationToken }, { status: 201 })
    }
    return NextResponse.json({ user: publicUser }, { status: 201 })
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Registration failed' }, { status: 400 })
  }
}
