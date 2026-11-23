import { NextResponse } from 'next/server'
import { getTursoClient, query } from '@/lib/turso'
import crypto from 'node:crypto'
import { getCurrentUserId } from '@/lib/session'
import { createIcsEvent } from '@/lib/ics'
import { rateLimit } from '@/lib/rate-limit'
import { webinarSchema, safeParse } from '@/lib/validation'
import { sendEmail, templates } from '@/lib/email'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  try {
    const uid = await getCurrentUserId()
    const limit = rateLimit(`webinar:${uid ?? 'guest'}`, { limit: 10, windowMs: 60 * 1000 })
    if (!limit.allowed) {
      return NextResponse.json(
        { error: 'Too many registrations. Try again shortly.' },
        { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } },
      )
    }

    const parsed = safeParse(webinarSchema, await req.json())
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error }, { status: 400 })
    }
    const { webinarId, name } = parsed.data

    await getTursoClient().execute(
      `CREATE TABLE IF NOT EXISTS webinar_registrations (
        id TEXT PRIMARY KEY,
        auth_user_id TEXT NOT NULL,
        webinar_id TEXT NOT NULL,
        ics_url TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,
    )

    const id = `webreg_${crypto.randomUUID()}`
    const webinars = await query<{ title: string; starts_at: string | null; duration_min: number }>(
      'SELECT title, starts_at, duration_min FROM webinars WHERE CAST(id AS TEXT) = ? OR slug = ? LIMIT 1', [String(webinarId), String(webinarId)],
    )
    const webinar = webinars[0]
    const start = webinar?.starts_at ? new Date(webinar.starts_at) : new Date(Date.now() + 7 * 86400_000)
    const end = new Date(start.getTime() + (webinar?.duration_min || 60) * 60_000)
    const icsUrl = `/api/webinars/register/${id}/ics`

    await getTursoClient().execute({
      sql: `INSERT INTO webinar_registrations (id, auth_user_id, webinar_id, ics_url, created_at)
            VALUES (?, ?, ?, ?, datetime('now'))`,
      args: [id, uid ?? 'guest', webinarId, icsUrl],
    })

    const ics = createIcsEvent({
      uid: id,
      title: `SavvyPro Webinar: ${webinar?.title ?? 'Beginner Freelancer Blueprint'}`,
      description: `Hi ${name ?? 'there'}, you're registered for the SavvyPro webinar.`,
      startsAt: start,
      endsAt: end,
    })

    const title = String(webinar?.title ?? 'SavvyPro webinar')
    const email = parsed.data.email
    if (email) await sendEmail({ to: email, ...templates.webinar(name || (email.split('@')[0] ?? 'Learner'), title) })

    return NextResponse.json(
      {
        ok: true,
        registrationId: id,
        icsUrl,
        startsAt: start.toISOString(),
        ics: Buffer.from(ics).toString('base64'),
      },
      { status: 201 },
    )
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
