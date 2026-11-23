import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUserId } from '@/lib/session'
import { markNotificationRead } from '@/lib/notifications'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function PATCH(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const uid = await getCurrentUserId()
  if (!uid) return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  const { id } = await params
  const ok = await markNotificationRead(uid, id)
  return NextResponse.json({ ok }, { status: ok ? 200 : 404 })
}
