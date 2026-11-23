import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/session'
import { getUserById, createEmailVerificationToken } from '@/lib/auth'
import { sendEmail, canExposeDevMailTokens } from '@/lib/email'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ error: 'Sign in required' }, { status: 401 })
  const user = await getUserById(session.uid)
  if (!user) return NextResponse.json({ error: 'Account not found' }, { status: 404 })
  if (user.email_verified === 1) return NextResponse.json({ ok: true, alreadyVerified: true })

  const token = await createEmailVerificationToken(user.id)
  const url = `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/verify?token=${token}`
  let devVerificationToken: string | undefined
  await sendEmail({
    to: user.email, subject: 'Verify your SavvyPro email',
    html: `<p>Verify your email: <a href="${url}">${url}</a></p>`, template: 'email-verification',
  })
  if (canExposeDevMailTokens()) devVerificationToken = token
  const _ = req
  return NextResponse.json({ ok: true, devVerificationToken })
}
