import { NextResponse } from 'next/server'
import { query } from '@/lib/turso'
import { createIcsEvent } from '@/lib/ics'
import { getCurrentUserId } from '@/lib/session'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const uid = await getCurrentUserId()
  if (!uid) return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  try {
    const rows = await query<{ id: string; webinar_id: string }>(
      `SELECT id, webinar_id FROM webinar_registrations WHERE id = ? AND auth_user_id = ?`,
      [id, uid],
    )
    if (rows.length === 0) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }
    const registration = rows[0]!
    const webinars = await query<{ title: string; starts_at: string | null; duration_min: number }>(
      'SELECT title, starts_at, duration_min FROM webinars WHERE CAST(id AS TEXT) = ? OR slug = ? LIMIT 1',
      [registration.webinar_id, registration.webinar_id],
    )
    const webinar = webinars[0]
    // Use the scheduled time from the CMS. The previous hard-coded "7 days from
    // now at 18:00 UTC" produced invites that did not match the real event.
    const startsAt = webinar?.starts_at ? new Date(webinar.starts_at) : new Date(Date.now() + 7 * 86400_000)
    const end = new Date(startsAt.getTime() + (webinar?.duration_min || 60) * 60_000)
    const ics = createIcsEvent({
      uid: id,
      title: `SavvyPro Webinar: ${webinar?.title ?? 'Beginner Freelancer Blueprint'}`,
      description: "You're registered for the SavvyPro webinar.",
      startsAt: startsAt,
      endsAt: end,
    })
    return new NextResponse(ics, {
      status: 200,
      headers: {
        'Content-Type': 'text/calendar; charset=utf-8',
        'Content-Disposition': `attachment; filename="webinar-${id}.ics"`,
      },
    })
  } catch {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
}
