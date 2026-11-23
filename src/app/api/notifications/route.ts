import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUserId } from '@/lib/session'
import { listNotifications, unreadCount, markAllNotificationsRead, listAnnouncements } from '@/lib/notifications'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const uid = await getCurrentUserId()
  if (!uid) return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  const url = new URL(req.url)
  const unreadOnly = url.searchParams.get('unread') === '1'
  const limit = Math.min(200, Math.max(1, Number(url.searchParams.get('limit')) || 50))
  const [items, unread, announcements] = await Promise.all([
    listNotifications(uid, limit, unreadOnly), unreadCount(uid), listAnnouncements(),
  ])
  return NextResponse.json({ items, unread, announcements })
}

export async function PATCH() {
  const uid = await getCurrentUserId()
  if (!uid) return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  await markAllNotificationsRead(uid)
  return NextResponse.json({ ok: true })
}
