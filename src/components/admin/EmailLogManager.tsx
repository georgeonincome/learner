'use client'

import { useCallback, useEffect, useState } from 'react'

interface EmailRow { id: number; to_addr: string; template: string; subject: string; status: string; driver: string; created_at: string }

/**
 * Email log viewer + test send. Shows every message recorded by the outbox
 * (delivered via SMTP or parked in the dev outbox) and lets an administrator
 * send a test email to verify delivery configuration.
 */
export function EmailLogManager() {
  const [rows, setRows] = useState<EmailRow[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [status, setStatus] = useState('')
  const [q, setQ] = useState('')
  const [smtp, setSmtp] = useState<boolean | null>(null)
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState('')
  const [testTo, setTestTo] = useState('')
  const [sending, setSending] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/admin/emails?page=${page}&pageSize=50${status ? `&status=${status}` : ''}${q ? `&q=${encodeURIComponent(q)}` : ''}`, { cache: 'no-store' })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) { setMsg(data.error ?? 'Could not load the email log.'); return }
      setRows(data.emails ?? []); setTotal(Number(data.total ?? 0)); setPages(Number(data.pages ?? 1)); setSmtp(Boolean(data.smtpConfigured))
    } catch {
      setMsg('Network error while loading the email log.')
    } finally {
      setLoading(false)
    }
  }, [page, status, q])

  useEffect(() => { void load() }, [load])

  async function resend(row: EmailRow) {
    setSending(true); setMsg('')
    try {
      const res = await fetch('/api/admin/emails', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'resend', id: row.id }),
      })
      const data = await res.json().catch(() => ({}))
      setMsg(res.ok ? data.message : (data.error ?? 'Failed to resend.'))
      if (res.ok) await load()
    } catch {
      setMsg('Network error while resending.')
    } finally { setSending(false) }
  }

  async function sendTest(e: React.FormEvent) {
    e.preventDefault()
    if (!testTo.trim()) return
    setSending(true); setMsg('')
    try {
      const res = await fetch('/api/admin/emails', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to: testTo.trim() }),
      })
      const data = await res.json().catch(() => ({}))
      setMsg(res.ok ? data.message : (data.error ?? 'Failed to send.'))
      if (res.ok) { setTestTo(''); setPage(1); await load() }
    } catch {
      setMsg('Network error while sending the test email.')
    } finally {
      setSending(false)
    }
  }

  const statusStyle = (s: string) =>
    s === 'sent' ? 'text-[var(--color-success)]' : s === 'failed' ? 'text-[var(--color-danger)]' : 'text-[var(--color-warning)]'

  return (
    <div className="space-y-8">
      <section className="rounded-xl border border-border-card p-5">
        <h3 className="font-semibold text-text-primary mb-1">Email delivery</h3>
        <p className="text-sm text-text-secondary mb-4">
          {smtp === null ? 'Checking configuration…' : smtp
            ? 'SMTP is configured — messages are delivered live.'
            : 'SMTP is NOT configured — messages are recorded to the dev outbox only. Set SMTP_HOST, SMTP_USER and SMTP_PASSWORD to deliver.'}
        </p>
        <form onSubmit={sendTest} className="flex flex-wrap items-end gap-3">
          <label className="text-xs text-text-secondary">Send a test email to
            <input type="email" required value={testTo} onChange={(e) => setTestTo(e.target.value)} placeholder="you@example.com" className="ml-2 rounded border border-border-card bg-surface px-2 py-1 text-sm text-text-primary" />
          </label>
          <button type="submit" disabled={sending} className="rounded bg-primary px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-60">{sending ? 'Sending…' : 'Send test'}</button>
        </form>
      </section>

      <section className="rounded-xl border border-border-card p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-semibold text-text-primary">Log <span className="text-sm text-text-muted">({total})</span></h3>
          <div className="flex flex-wrap gap-2">
            <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }} className="rounded border border-border-card bg-surface px-2 py-1 text-xs text-text-primary">
              <option value="">All statuses</option>
              <option value="sent">Sent</option>
              <option value="outbox">Outbox</option>
            </select>
            <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1) }} placeholder="Search recipient or subject…" className="min-w-[220px] rounded border border-border-card bg-surface px-2 py-1 text-xs text-text-primary" />
          </div>
        </div>
        {loading ? <p className="py-6 text-center text-sm text-text-muted">Loading…</p> : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border-card text-text-muted">
                <tr><th className="py-1 pr-3">To</th><th className="py-1 pr-3">Subject</th><th className="py-1 pr-3">Template</th><th className="py-1 pr-3">Status</th><th className="py-1 pr-3">When</th><th /></tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-b border-border-card">
                    <td className="py-1 pr-3 text-text-primary">{r.to_addr}</td>
                    <td className="py-1 pr-3 text-text-secondary">{r.subject}</td>
                    <td className="py-1 pr-3 font-mono text-xs text-text-muted">{r.template}</td>
                    <td className={`py-1 pr-3 font-medium ${statusStyle(r.status)}`}>{r.status}</td>
                    <td className="py-1 pr-3 text-xs text-text-muted">{r.created_at}</td>
                    <td><button type="button" onClick={() => void resend(r)} disabled={sending} className="text-xs text-primary hover:underline disabled:opacity-50">Resend</button></td>
                  </tr>
                ))}
                {!rows.length ? <tr><td colSpan={5} className="py-6 text-center text-text-muted">No emails recorded yet.</td></tr> : null}
              </tbody>
            </table>
          </div>
        )}
        <div className="mt-4 flex items-center justify-between text-sm text-text-muted">
          <span>Page {page} of {pages}</span>
          <div className="flex gap-2">
            <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded border border-border-card px-2 py-1 text-xs disabled:opacity-50">Previous</button>
            <button type="button" disabled={page >= pages} onClick={() => setPage((p) => p + 1)} className="rounded border border-border-card px-2 py-1 text-xs disabled:opacity-50">Next</button>
          </div>
        </div>
      </section>
      {msg ? <p role="status" className="text-sm text-primary">{msg}</p> : null}
    </div>
  )
}