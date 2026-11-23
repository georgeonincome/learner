'use client'

import { useEffect, useState } from 'react'

interface Request { id: string; auth_user_id: string; email: string; name: string; subject: string; body: string; status: string; created_at: string }

export function SupportManager() {
  const [items, setItems] = useState<Request[]>([])
  async function load() {
    const res = await fetch('/api/admin/support')
    if (res.ok) setItems((await res.json()).items ?? [])
  }
  useEffect(() => { void load() }, [])

  async function setStatus(id: string, status: string) {
    await fetch('/api/admin/support', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status }),
    })
    await load()
  }

  return (
    <div className="space-y-3">
      {items.length ? items.map((r) => (
        <div key={r.id} className="rounded-xl border border-border-card p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold text-text-primary">{r.subject}</h3>
              <p className="text-xs text-text-muted">{r.name || r.email || r.auth_user_id} · {r.created_at}</p>
            </div>
            <select value={r.status} onChange={(e) => setStatus(r.id, e.target.value)} className="rounded border border-border-card bg-surface px-2 py-1 text-sm text-text-primary">
              <option value="open">Open</option>
              <option value="in_progress">In progress</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
          </div>
          <p className="mt-3 whitespace-pre-line text-sm text-text-secondary">{r.body}</p>
        </div>
      )) : <p className="text-sm text-text-muted">No support requests yet.</p>}
    </div>
  )
}
