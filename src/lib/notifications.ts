import { randomUUID } from 'node:crypto'
import { query, getTursoClient } from '@/lib/turso'

/**
 * Central notification service. In-app notifications are persisted relationally;
 * email delivery is delegated to the existing email outbox where configured.
 * Every function fails soft so a notification problem never breaks a purchase
 * or enrolment journey.
 */

export interface NotificationRow {
  id: string
  auth_user_id: string
  type: string
  title: string
  body: string
  data: string
  read_at: string | null
  created_at: string
}

export interface CreateNotificationInput {
  type?: string
  title: string
  body?: string
  data?: Record<string, unknown>
}

export async function createNotification(uid: string, input: CreateNotificationInput): Promise<string | null> {
  if (!uid) return null
  const id = randomUUID()
  try {
    await getTursoClient().execute({
      sql: `INSERT INTO notifications (id, auth_user_id, type, title, body, data)
            VALUES (?, ?, ?, ?, ?, ?)`,
      args: [id, uid, input.type ?? 'system', input.title, input.body ?? '', JSON.stringify(input.data ?? {})],
    })
    return id
  } catch {
    return null
  }
}

export async function listNotifications(uid: string, limit = 50, unreadOnly = false): Promise<NotificationRow[]> {
  if (!uid) return []
  try {
    return await query<NotificationRow>(
      `SELECT id, auth_user_id, type, title, body, data, read_at, created_at
       FROM notifications WHERE auth_user_id = ? ${unreadOnly ? 'AND read_at IS NULL' : ''}
       ORDER BY created_at DESC LIMIT ?`,
      [uid, limit],
    )
  } catch {
    return []
  }
}

export async function unreadCount(uid: string): Promise<number> {
  if (!uid) return 0
  try {
    const rows = await query<{ n: number }>(
      'SELECT COUNT(*) n FROM notifications WHERE auth_user_id = ? AND read_at IS NULL',
      [uid],
    )
    return Number(rows[0]?.n ?? 0)
  } catch {
    return 0
  }
}

export async function markNotificationRead(uid: string, id: string): Promise<boolean> {
  try {
    const res = await getTursoClient().execute({
      sql: 'UPDATE notifications SET read_at = CURRENT_TIMESTAMP WHERE id = ? AND auth_user_id = ?',
      args: [id, uid],
    })
    return (res.rowsAffected ?? 0) > 0
  } catch {
    return false
  }
}

export async function markAllNotificationsRead(uid: string): Promise<void> {
  try {
    await getTursoClient().execute({
      sql: 'UPDATE notifications SET read_at = CURRENT_TIMESTAMP WHERE auth_user_id = ? AND read_at IS NULL',
      args: [uid],
    })
  } catch {
    // ignore
  }
}

/** Send a templated notification, substituting {{var}} placeholders. */
export async function notifyFromTemplate(slug: string, uid: string, vars: Record<string, string> = {}): Promise<void> {
  try {
    const rows = await query<{ subject: string; body: string; channel: string }>(
      'SELECT subject, body, channel FROM notification_templates WHERE slug = ?',
      [slug],
    )
    const tpl = rows[0]
    const sub = (s: string) => s.replace(/\{\{(\w+)\}\}/g, (_, k: string) => vars[k] ?? '')
    await createNotification(uid, {
      type: slug,
      title: tpl ? sub(tpl.subject) : sub(slug),
      body: tpl ? sub(tpl.body) : '',
      data: vars,
    })
  } catch {
    // ignore
  }
}

export type Audience = 'all' | 'students' | 'members' | string

/** Broadcast to a segment. `members` targets active membership holders; any
 *  other non-reserved value is treated as a role slug. */
export async function broadcastNotification(input: CreateNotificationInput & { audience: Audience }): Promise<number> {
  let uids: string[] = []
  try {
    if (input.audience === 'all') {
      const rows = await query<{ auth_user_id: string }>('SELECT auth_user_id FROM profiles')
      uids = rows.map((r) => r.auth_user_id)
    } else if (input.audience === 'members') {
      const rows = await query<{ auth_user_id: string }>("SELECT DISTINCT auth_user_id FROM memberships WHERE status = 'active'")
      uids = rows.map((r) => r.auth_user_id)
    } else if (input.audience === 'students') {
      const rows = await query<{ auth_user_id: string }>('SELECT DISTINCT auth_user_id FROM enrollments')
      uids = rows.map((r) => r.auth_user_id)
    } else {
      const rows = await query<{ auth_user_id: string }>(
        `SELECT ur.auth_user_id FROM user_roles ur JOIN roles r ON r.id = ur.role_id WHERE r.slug = ?`,
        [input.audience],
      )
      uids = rows.map((r) => r.auth_user_id)
    }
  } catch {
    return 0
  }
  let sent = 0
  for (const uid of uids) {
    if (await createNotification(uid, input)) sent++
  }
  return sent
}

export async function listAnnouncements(limit = 30) {
  try {
    return await query<any>('SELECT * FROM announcements ORDER BY published_at DESC LIMIT ?', [limit])
  } catch {
    return []
  }
}

export async function createAnnouncement(input: { title: string; body?: string; audience?: string; author?: string }) {
  const id = randomUUID()
  await getTursoClient().execute({
    sql: 'INSERT INTO announcements (id, title, body, audience, author) VALUES (?, ?, ?, ?, ?)',
    args: [id, input.title, input.body ?? '', input.audience ?? 'all', input.author ?? 'system'],
  })
  void broadcastNotification({ title: input.title, body: input.body, audience: input.audience ?? 'all', type: 'announcement' })
  return id
}

export async function listTemplates() {
  try {
    return await query<any>('SELECT * FROM notification_templates ORDER BY slug')
  } catch {
    return []
  }
}

export async function upsertTemplate(input: { slug: string; subject: string; body: string; channel?: string }) {
  await getTursoClient().execute({
    sql: `INSERT INTO notification_templates (slug, subject, body, channel, updated_at)
          VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
          ON CONFLICT(slug) DO UPDATE SET subject = excluded.subject, body = excluded.body,
            channel = excluded.channel, updated_at = CURRENT_TIMESTAMP`,
    args: [input.slug, input.subject, input.body, input.channel ?? 'in_app'],
  })
}
