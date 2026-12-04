import nodemailer from 'nodemailer'
import { query } from '@/lib/turso'

/**
 * Email delivery (M8). SMTP when configured; otherwise an auditable dev outbox
 * in the `email_log` table. Every call is recorded so journeys can be verified
 * without production credentials.
 */
export interface MailInput { to: string; subject: string; html: string; template: string }

/** True only when SMTP is fully configured (same condition used by sendEmail). */
export function canDeliverEmail(): boolean {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD)
}

/**
 * One-time email tokens must never be returned to callers by default: doing so
 * turns "request a password reset for <victim>" into an account takeover.
 * Local development can opt in explicitly with ALLOW_DEV_MAIL_TOKENS=true.
 */
export function canExposeDevMailTokens(): boolean {
  return process.env.NODE_ENV !== 'production' && process.env.ALLOW_DEV_MAIL_TOKENS === 'true'
}

export async function sendEmail(input: MailInput): Promise<{ delivered: boolean; id: string }> {
  const id = `mail_${crypto.randomUUID()}`
  let delivered = false
  const host = process.env.SMTP_HOST
  if (host && process.env.SMTP_USER && process.env.SMTP_PASSWORD) {
    try {
      const transport = nodemailer.createTransport({
        host,
        port: Number(process.env.SMTP_PORT || 587),
        secure: Number(process.env.SMTP_PORT || 587) === 465,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
      })
      await transport.sendMail({
        from: process.env.SMTP_FROM || 'SavvyPro <no-reply@savvypro.org>',
        to: input.to, subject: input.subject, html: input.html,
      })
      delivered = true
    } catch (err) {
      console.error('[email] SMTP delivery failed:', err)
    }
  }
  await query(
    `INSERT INTO email_log (to_addr, template, subject, status, driver, created_at)
     VALUES (?, ?, ?, ?, ?, datetime('now'))`,
    [input.to, input.template, input.subject, delivered ? 'sent' : 'outbox', delivered ? 'smtp' : 'outbox'],
  ).catch(() => {})
  return { delivered, id }
}

const wrap = (title: string, body: string) =>
  `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#14213d">
     <h1 style="font-size:20px">${title}</h1>${body}
     <p style="font-size:12px;color:#667">SavvyPro · ${new Date().getFullYear()}</p>
   </div>`

export const templates = {
  welcome: (name: string, site = 'SavvyPro') => ({
    subject: `Welcome to ${site}`,
    html: wrap('Welcome', `<p>Hi ${name},</p><p>Welcome to ${site}! Your learning journey starts now. Access to courses and resources is now available in your dashboard.</p>`),
    template: 'welcome',
  }),
  receipt: (name: string, orderId: string, amount: string) => ({
    subject: `Your SavvyPro receipt (${orderId})`,
    html: wrap('Payment received', `<p>Hi ${name},</p><p>We received your payment of <strong>${amount}</strong>. Your order <strong>${orderId}</strong> is confirmed and your access is active.</p>`),
    template: 'receipt',
  }),
  lead: (name: string, slug: string) => ({
    subject: 'Your free download from SavvyPro',
    html: wrap('Your download is ready', `<p>Hi ${name},</p><p>Thanks for requesting <strong>${slug}</strong>. Your download link is attached to this request in your account library.</p>`),
    template: 'lead-delivery',
  }),
  password_reset: (name: string, resetLink: string) => ({
    subject: 'Reset your SavvyPro password',
    html: wrap('Password reset', `<p>Hi ${name},</p><p>Use the link below to reset your password. The link will expire in 1 hour: <strong>${resetLink}</strong></p>`),
    template: 'password_reset',
  }),
  booking: (name: string, when: string) => ({
    subject: 'Your coaching session is booked',
    html: wrap('Session confirmed', `<p>Hi ${name},</p><p>Your 1-on-1 session is scheduled for <strong>${when}</strong>. A calendar invite (.ics) is available in your dashboard.</p>`),
    template: 'booking',
  }),
  webinar: (name: string, title: string) => ({
    subject: `You're registered: ${title}`,
    html: wrap('Webinar registration', `<p>Hi ${name},</p><p>You're registered for <strong>${title}</strong>. Add the event to your calendar from your dashboard.</p>`),
    template: 'webinar',
  }),
  verification: (name: string, verifyLink: string) => ({
    subject: 'Verify your SavvyPro email',
    html: wrap('Verify your email', `<p>Hi ${name},</p><p>Welcome to SavvyPro. Please confirm your email address: <a href="${verifyLink}">${verifyLink}</a></p><p>The link expires in 24 hours.</p>`),
    template: 'email-verification',
  }),
  enrollment: (name: string, course: string) => ({
    subject: `You're enrolled: ${course}`,
    html: wrap('You are enrolled', `<p>Hi ${name},</p><p>You now have full access to <strong>${course}</strong>. Start learning right away from your dashboard.</p>`),
    template: 'enrollment',
  }),
  free_claim: (name: string, item: string) => ({
    subject: 'Your free item is ready',
    html: wrap('Your item is ready', `<p>Hi ${name},</p><p><strong>${item}</strong> has been added to your library at no cost. Enjoy!</p>`),
    template: 'free_claim',
  }),
  /** Generic broadcast/announcement email (used by the notifications channel). */
  notification: (name: string, title: string, body: string) => ({
    subject: title,
    html: wrap(title, `<p>Hi ${name},</p><p>${body}</p>`),
    template: 'notification',
  }),
}
