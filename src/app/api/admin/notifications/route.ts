import { NextRequest, NextResponse } from 'next/server'
import { requireAdminPermission } from '@/lib/admin-guard'
import { PERMISSIONS, logAudit } from '@/lib/rbac'
import {
  broadcastNotification, createAnnouncement, listAnnouncements,
  listTemplates, upsertTemplate,
} from '@/lib/notifications'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET() {
  const admin = await requireAdminPermission(PERMISSIONS.NOTIFICATIONS_MANAGE)
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const [announcements, templates] = await Promise.all([listAnnouncements(), listTemplates()])
  return NextResponse.json({ announcements, templates })
}

export async function POST(req: NextRequest) {
  const admin = await requireAdminPermission(PERMISSIONS.NOTIFICATIONS_MANAGE)
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  try {
    const body = await req.json()
    const action = String(body.action ?? 'broadcast')
    if (action === 'announcement') {
      const id = await createAnnouncement({
        title: String(body.title ?? ''), body: String(body.body ?? ''),
        audience: String(body.audience ?? 'all'), author: admin.uid,
        channel: String(body.channel ?? 'in_app'),
      })
      await logAudit(admin.uid, 'announcement.create', 'announcements', id, body)
      return NextResponse.json({ ok: true, id }, { status: 201 })
    }
    if (action === 'template') {
      await upsertTemplate({
        slug: String(body.slug ?? ''), subject: String(body.subject ?? ''),
        body: String(body.body ?? ''), channel: String(body.channel ?? 'in_app'),
      })
      await logAudit(admin.uid, 'template.upsert', 'notification_templates', body.slug, body)
      return NextResponse.json({ ok: true })
    }
    const sent = await broadcastNotification({
      title: String(body.title ?? ''), body: String(body.body ?? ''),
      type: String(body.type ?? 'announcement'), audience: String(body.audience ?? 'all'),
      channel: String(body.channel ?? 'in_app'),
    })
    await logAudit(admin.uid, 'notification.broadcast', 'notifications', body.audience, { sent, title: body.title })
    return NextResponse.json({ ok: true, sent }, { status: 201 })
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Failed' }, { status: 400 })
  }
}
