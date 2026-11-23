import { NextResponse } from 'next/server'
import { getCurrentUserId, getSessionUser } from '@/lib/session'
import { hasPermission, PERMISSIONS } from '@/lib/rbac'
import { deleteLessonDiscussion } from '@/lib/lesson-discussions'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const uid = await getCurrentUserId()
  if (!uid) return NextResponse.json({ error: 'Sign in required' }, { status: 401 })
  const session = await getSessionUser()
  const isStaff = session ? await hasPermission(session.uid, PERMISSIONS.POSTS_MANAGE) : false
  const { id } = await params
  const ok = await deleteLessonDiscussion(uid, id, isStaff)
  return NextResponse.json({ ok }, { status: ok ? 200 : 404 })
}
