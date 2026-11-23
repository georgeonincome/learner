import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getSessionUser } from '@/lib/session'
import {
  getUserById, updateUser, setAccountStatus, deleteAllSessions,
  createEmailVerificationToken, toPublicUser,
} from '@/lib/auth'
import { getTursoClient } from '@/lib/turso'
import { sendEmail } from '@/lib/email'
import { logAudit } from '@/lib/rbac'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const patchSchema = z.object({
  firstName: z.string().max(80).optional(),
  lastName: z.string().max(80).optional(),
  phone: z.string().max(40).optional(),
  country: z.string().max(80).optional(),
  bio: z.string().max(2000).optional(),
  avatarMediaId: z.string().max(120).optional(),
  email: z.string().email().optional(),
})

async function patchProfile(req: NextRequest) {
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ error: 'Sign in required' }, { status: 401 })
  const body = patchSchema.safeParse(await req.json().catch(() => null))
  if (!body.success) return NextResponse.json({ error: 'Invalid profile data' }, { status: 400 })
  const current = await getUserById(session.uid)
  if (!current) return NextResponse.json({ error: 'Account not found' }, { status: 404 })
  const p = body.data
  const emailChanged = Boolean(p.email && p.email.toLowerCase() !== current.email.toLowerCase())
  const user = await updateUser(session.uid, {
    ...(p.firstName !== undefined ? { first_name: p.firstName } : {}),
    ...(p.lastName !== undefined ? { last_name: p.lastName } : {}),
    ...(p.firstName !== undefined || p.lastName !== undefined
      ? { full_name: `${p.firstName ?? current.first_name} ${p.lastName ?? current.last_name}`.trim() }
      : {}),
    ...(p.phone !== undefined ? { phone: p.phone } : {}),
    ...(p.country !== undefined ? { country: p.country } : {}),
    ...(p.bio !== undefined ? { bio: p.bio } : {}),
    ...(p.avatarMediaId !== undefined ? { avatar_media_id: p.avatarMediaId } : {}),
    ...(p.email ? { email: p.email.toLowerCase() } : {}),
  })
  if (emailChanged) {
    await getTursoClient().execute({ sql: 'UPDATE users SET email_verified = 0 WHERE id = ?', args: [session.uid] })
    const token = await createEmailVerificationToken(session.uid)
    const url = `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/verify?token=${token}`
    if (process.env.EMAIL_DRIVER === 'smtp' && process.env.SMTP_HOST) {
      await sendEmail({ to: p.email!, subject: 'Verify your new email', html: `<p>Verify your email: <a href="${url}">${url}</a></p>`, template: 'email-verification' })
    }
  }
  await logAudit(session.uid, 'profile.update', 'users', session.uid, p)
  return NextResponse.json({ profile: user ? toPublicUser(user) : null, ok: true })
}

export async function GET() {
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ error: 'Sign in required' }, { status: 401 })
  const user = await getUserById(session.uid)
  // Never expose the password hash (or other internal columns) to the client.
  const profile = user ? {
    id: user.id,
    email: user.email,
    first_name: user.first_name,
    last_name: user.last_name,
    full_name: user.full_name,
    display_name: user.display_name,
    phone: user.phone,
    country: user.country,
    bio: user.bio,
    avatar_media_id: user.avatar_media_id,
    email_verified: user.email_verified,
    account_status: user.account_status,
    role: user.role,
  } : null
  return NextResponse.json({ profile })
}

export async function PATCH(req: NextRequest) { return patchProfile(req) }
export async function POST(req: NextRequest) { return patchProfile(req) }

export async function DELETE(req: NextRequest) {
  const session = await getSessionUser()
  if (!session) return NextResponse.json({ error: 'Sign in required' }, { status: 401 })
  const body = await req.json().catch(() => ({}))
  if (String(body.confirm ?? '').toUpperCase() !== 'DELETE') {
    return NextResponse.json({ error: 'Type DELETE to confirm account deletion.' }, { status: 400 })
  }
  await setAccountStatus(session.uid, 'deleted')
  await deleteAllSessions(session.uid)
  await getTursoClient().execute({ sql: "UPDATE entitlements SET status = 'revoked' WHERE auth_user_id = ?", args: [session.uid] })
  await logAudit(session.uid, 'account.delete', 'users', session.uid, { self_service: true })
  const res = NextResponse.json({ ok: true })
  res.cookies.set('lena_session', '', { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 0 })
  return res
}
