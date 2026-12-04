'use client'

import { useEffect, useState } from 'react'

interface Announcement { id: string; title: string; body: string; audience: string; published_at: string }
interface Template { slug: string; subject: string; body: string; channel: string }

export function NotificationsManager() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [templates, setTemplates] = useState<Template[]>([])
  const [broadcast, setBroadcast] = useState({ title: '', body: '', audience: 'all', channel: 'in_app' })
  const [message, setMessage] = useState('')

  async function load() {
    const res = await fetch('/api/admin/notifications')
    if (!res.ok) return
    const data = await res.json()
    setAnnouncements(data.announcements ?? [])
    setTemplates(data.templates ?? [])
  }
  useEffect(() => { void load() }, [])

  async function send(action: string, payload: Record<string, string>) {
    setMessage('Sending…')
    const res = await fetch('/api/admin/notifications', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, ...payload }),
    })
    const data = await res.json()
    setMessage(res.ok ? (data.sent !== undefined ? `Sent to ${data.sent} users.` : 'Saved.') : (data.error ?? 'Failed.'))
    await load()
  }

  async function saveTemplate(t: Template) {
    await send('template', { slug: t.slug, subject: t.subject, body: t.body, channel: t.channel })
  }

  return (
    <div className="space-y-8">
      <section className="rounded-xl border border-border-card p-5">
        <h3 className="font-semibold text-text-primary mb-3">Broadcast a notification</h3>
        <div className="space-y-3">
          <input value={broadcast.title} onChange={(e) => setBroadcast({ ...broadcast, title: e.target.value })} placeholder="Title" className="w-full rounded-md border border-border-card bg-surface px-3 py-2 text-sm text-text-primary" />
          <textarea value={broadcast.body} onChange={(e) => setBroadcast({ ...broadcast, body: e.target.value })} placeholder="Message" rows={3} className="w-full rounded-md border border-border-card bg-surface px-3 py-2 text-sm text-text-primary" />
          <div className="flex items-center gap-3">
            <select value={broadcast.audience} onChange={(e) => setBroadcast({ ...broadcast, audience: e.target.value })} className="rounded-md border border-border-card bg-surface px-3 py-2 text-sm text-text-primary">
              <option value="all">All users</option>
              <option value="students">Enrolled students</option>
              <option value="members">Active members</option>
              <option value="admin">Administrators</option>
              <option value="instructor">Instructors</option>
            </select>
            <select value={broadcast.channel} onChange={(e) => setBroadcast({ ...broadcast, channel: e.target.value })} className="rounded-md border border-border-card bg-surface px-3 py-2 text-sm text-text-primary">
              <option value="in_app">In-app only</option>
              <option value="email">In-app + Email</option>
            </select>
            <button type="button" onClick={() => send('broadcast', broadcast)} className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white">Send broadcast</button>
            <button type="button" onClick={() => send('announcement', broadcast)} className="rounded-md border border-border-card px-4 py-2 text-sm font-semibold text-text-primary">Publish announcement</button>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-border-card p-5">
        <h3 className="font-semibold text-text-primary mb-3">Notification templates</h3>
        <div className="space-y-3">
          {templates.map((t) => (
            <div key={t.slug} className="rounded-lg bg-surface p-3">
              <p className="font-mono text-xs text-primary mb-2">{t.slug} · {t.channel}</p>
              <input value={t.subject} onChange={(e) => setTemplates((prev) => prev.map((x) => x.slug === t.slug ? { ...x, subject: e.target.value } : x))} className="w-full rounded border border-border-card bg-surface px-2 py-1 text-sm text-text-primary mb-2" />
              <textarea value={t.body} onChange={(e) => setTemplates((prev) => prev.map((x) => x.slug === t.slug ? { ...x, body: e.target.value } : x))} rows={2} className="w-full rounded border border-border-card bg-surface px-2 py-1 text-sm text-text-primary" />
              <button type="button" onClick={() => saveTemplate(t)} className="mt-2 rounded bg-primary px-3 py-1 text-xs font-semibold text-white">Save template</button>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-border-card p-5">
        <h3 className="font-semibold text-text-primary mb-3">Recent announcements</h3>
        {announcements.length ? (
          <ul className="space-y-2 text-sm text-text-secondary">
            {announcements.map((a) => <li key={a.id}><strong className="text-text-primary">{a.title}</strong> · {a.audience} · {a.published_at}</li>)}
          </ul>
        ) : <p className="text-sm text-text-muted">No announcements yet.</p>}
      </section>
      {message ? <p className="text-sm text-primary" role="status">{message}</p> : null}
    </div>
  )
}
