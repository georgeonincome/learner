'use client'

import { useState } from 'react'

/** Contact form that posts JSON to the real /api/forms/submit endpoint. */
export function ContactForm({ page = '/contact-us' }: { page?: string }) {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (busy) return
    setBusy(true); setStatus(null)
    try {
      const res = await fetch('/api/forms/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ formType: 'contact', page, ...form }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error ?? 'Could not send your message.')
      setStatus({ ok: true, message: 'Thank you — your message has been sent. We’ll be in touch soon.' })
      setForm({ name: '', email: '', message: '' })
    } catch (err) {
      setStatus({ ok: false, message: err instanceof Error ? err.message : 'Could not send your message.' })
    } finally {
      setBusy(false)
    }
  }

  const field = 'mt-2 w-full rounded-[8px] border border-[var(--color-border)] bg-white px-4 py-3 text-sm text-[var(--color-text-on-light)] outline-none focus:border-[#6662ff]'

  return (
    <form onSubmit={submit} className="space-y-5">
      <input type="hidden" name="formType" value="contact" />
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-medium text-[var(--color-text-on-light)]">
          Your name
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" className={field} />
        </label>
        <label className="block text-sm font-medium text-[var(--color-text-on-light)]">
          Email address
          <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" className={field} />
        </label>
      </div>
      <label className="block text-sm font-medium text-[var(--color-text-on-light)]">
        Message
        <textarea required rows={6} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="How can we help?" className={field} />
      </label>
      <button type="submit" disabled={busy} className="inline-flex items-center justify-center rounded-[50px] bg-[#ff007a] px-8 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#d90069] disabled:opacity-60">
        {busy ? 'Sending…' : 'Send message'}
      </button>
      {status ? <p role="status" className={`text-[14px] ${status.ok ? 'text-[var(--color-success)]' : 'text-[var(--color-danger)]'}`}>{status.message}</p> : null}
    </form>
  )
}
