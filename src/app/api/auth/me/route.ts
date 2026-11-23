import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/session'
import { toPublicUser, getUserById } from '@/lib/auth'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET() {
  const session = await getSessionUser()
  if (!session) return NextResponse.json(null)
  const user = await getUserById(session.uid)
  return NextResponse.json(user ? toPublicUser(user) : null)
}
