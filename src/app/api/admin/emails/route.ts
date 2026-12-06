import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/turso'
import { requireAdminPermission, getAdminIdentity } from '@/lib/admin-guard'
import { PERMISSIONS, logAudit } from '@/lib/rbac'
import { sendEmail, canDeliverEmail } from '@/lib/email'
import { rateLimit } from '@/lib/rate-limit'
import { z } from 'zod'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** Email log (outbox + delivered) viewer and test-send. */
export async function GET(req: NextRequest) {
  const admin = await requireAdminPermission(PERMISSIONS.NOTIFICATIONS_MANAGE)
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const url = new URL(req.url)
  const page = Math.max(1, Math.floor(Number(url.searchParams.get('page')) || 1))
  const pageSize = Math.max(1, Math.min(100, Math.floor(Number(url.searchParams.get('pageSize')) || 50)))
  const status = url.searchParams.get('status') ?? ''
  const q = (url.searchParams.get('q') ?? '').trim()
  const template = url.searchParams.get('template') ?? ''
  const where: string[] = []
  const args: any[] = []
  if (status) { where.push('status = ?'); args.push(status) }
  if (template) { where.push('template = ?'); args.push(template) }
  if (q) { where.push('(to_addr LIKE ? OR subject LIKE ?)'); args.push(`%${q}%`, `%${q}%`) }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : ''
  const countRows = await query<{ n: number }>(`SELECT COUNT(*) n FROM email_log ${whereSql}`, args)
  const total = Number(countRows[0]?.n ?? 0)
  const rows = await query<any>(
    `SELECT id, to_addr, template, subject, status, driver, created_at FROM email_log ${whereSql}
       ORDER BY id DESC LIMIT ? OFFSET ?`,
    [...args, pageSize, (page - 1) * pageSize],
  )
  return NextResponse.json({
    emails: rows, total, page, pageSize, pages: Math.ceil(total / pageSize),
    smtpConfigured: canDeliverEmail(),
  })
}

const testSchema = z.object({
  to: z.string().email().optional(),
  subject: z.string().max(200).optional(),
  action: z.enum(['test', 'resend']).optional(),
  id: z.number().int().positive().optional(),
}).refine((v) => v.action === 'resend' ? !!v.id : !!v.to, { message: 'Recipient or log id required' })

/** Send a test email (delivered via SMTP, or recorded to the dev outbox). */
export async function POST(req: NextRequest) {
  const admin = await getAdminIdentity()
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const guard = await requireAdminPermission(PERMISSIONS.NOTIFICATIONS_MANAGE)
  if (!guard) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const limit = rateLimit(`emailtest:${admin.uid}`, { limit: 10, windowMs: 60_000 })
  if (!limit.allowed) return NextResponse.json({ error: 'Too many attempts. Try again shortly.' }, { status: 429 })
  const parsed = testSchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'A valid recipient email is required.' }, { status: 400 })

  // Resend an existing log entry (useful when the first attempt landed in the
  // outbox and SMTP has since been configured).
  if (parsed.data.action === 'resend' && parsed.data.id) {
    const rows = await query<any>('SELECT to_addr, subject, template FROM email_log WHERE id = ? LIMIT 1', [parsed.data.id])
    const original = rows[0]
    if (!original) return NextResponse.json({ error: 'Email not found.' }, { status: 404 })
    const result = await sendEmail({
      to: original.to_addr,
      subject: original.subject,
      html: `<div style="font-family:Arial,sans-serif"><p>Resent copy of: <strong>${original.subject}</strong></p><p style="font-size:12px;color:#667">Resent by ${admin.uid}</p></div>`,
      template: `resend:${original.template}`,
    })
    try { await logAudit(admin.uid, 'email.resend', 'email_log', result.id, { id: parsed.data.id, to: original.to_addr }) } catch { /* non-fatal */ }
    return NextResponse.json({ ok: true, delivered: result.delivered, message: result.delivered ? 'Resent via SMTP.' : 'Recorded to the dev outbox.' })
  }

  const subject = parsed.data.subject?.trim() || 'SavvyPro test email'
  const result = await sendEmail({
    to: parsed.data.to!,
    subject,
    html: `<div style="font-family:Arial,sans-serif"><h2>It works!</h2><p>This is a test email from the SavvyPro admin panel.</p><p style="font-size:12px;color:#667">Sent by ${admin.uid}</p></div>`,
    template: 'test',
  })
  try { await logAudit(admin.uid, 'email.test', 'email_log', result.id, { to: parsed.data.to, delivered: result.delivered }) } catch { /* non-fatal */ }
  return NextResponse.json({
    ok: true,
    delivered: result.delivered,
    message: result.delivered ? 'Email sent via SMTP.' : 'SMTP is not configured — the message was recorded to the dev outbox.',
  })
}