'use client'

import { useCallback, useEffect, useState } from 'react'
import { CmsManager } from '@/components/admin/CmsManager'

function SubscriptionsListWithActions() {
  const [memberships, setMemberships] = useState<any[]>([])
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [total, setTotal] = useState(0)
  const [pages, setPages] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState('')
  const [q, setQ] = useState('')

  // Admin-scoped view: /api/memberships is deliberately user-scoped and
  // would only list the signed-in administrator's own subscriptions.
  const load = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const res = await fetch(`/api/admin/memberships?page=${page}&pageSize=${pageSize}${status ? `&status=${status}` : ''}${q ? `&q=${encodeURIComponent(q)}` : ''}`, { cache: 'no-store' })
      const d = await res.json()
      if (res.status === 403) {
        setError('You do not have permission to view subscriptions.')
        setMemberships([]); setTotal(0); setPages(0)
      } else if (!res.ok) {
        setError(d.error ?? 'Could not load subscriptions.')
        setMemberships([]); setTotal(0); setPages(0)
      } else {
        setMemberships(d.memberships ?? [])
        setTotal(Number(d.total ?? 0))
        setPages(Number(d.pages ?? 0))
      }
    } catch {
      setError('Network error while loading subscriptions.')
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, status, q])

  useEffect(() => { void load() }, [load])

  async function act(id: string, action: 'cancel' | 'renew' | 'activate') {
    const res = await fetch('/api/admin/memberships', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, action }),
    })
    setMessage(res.ok ? `Subscription ${action}led.` : 'Could not update subscription.')
    if (res.ok) await load()
  }

  return (
    <div className="rounded-[10px] border border-[var(--color-border-card)] bg-[var(--color-bg-surface)] p-6 mt-8">
      <h3 className="font-heading font-bold text-lg text-[var(--color-text-primary)] mb-4">Manage subscriptions ({total})</h3>
      <div className="mb-4 flex flex-wrap gap-2">
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }} className="rounded border border-border-card bg-surface px-2 py-1 text-xs text-text-primary">
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="cancelled">Cancelled</option>
          <option value="expired">Expired</option>
        </select>
        <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1) }} placeholder="Search customer…" className="min-w-[200px] rounded border border-border-card bg-surface px-2 py-1 text-xs text-text-primary" />
      </div>
      {message ? <p className="mb-2 text-xs text-[var(--color-primary-text)]" role="status">{message}</p> : null}
      {loading ? (
        <p className="text-sm text-[var(--color-text-muted)]">Loading…</p>
      ) : error ? (
        <p role="alert" className="text-sm text-red-500">{error}</p>
      ) : memberships.length === 0 ? (
        <p className="text-sm text-[var(--color-text-muted)]">No subscriptions yet.</p>
      ) : (
        <div className="space-y-2">
          {memberships.map((m) => (
            <div key={m.id} className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-[8px] border border-[var(--color-border-card)]">
              <div>
                <p className="text-sm text-[var(--color-text-primary)]">{m.tier} · {m.email || m.auth_user_id}</p>
                <p className="text-xs text-[var(--color-text-muted)]">Ends {m.ends_at ? new Date(m.ends_at).toLocaleDateString() : '—'} · {m.status}</p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => act(m.id, 'renew')} className="rounded border border-border-card px-2 py-1 text-xs">Renew</button>
                <button type="button" onClick={() => act(m.id, 'activate')} className="rounded border border-border-card px-2 py-1 text-xs">Activate</button>
                <button type="button" onClick={() => act(m.id, 'cancel')} className="rounded border border-red-500/40 px-2 py-1 text-xs text-red-500">Cancel</button>
              </div>
            </div>
          ))}
        </div>
      )}
      {!loading && !error ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-[var(--color-text-muted)]">
          <span>Page {page} of {pages || 1} · {total} total</span>
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-1">Per page
              <select value={pageSize} onChange={(e) => setPageSize(Number(e.target.value))} className="rounded border border-[var(--color-border-card)] bg-[var(--color-bg-surface)] px-2 py-1 text-xs text-[var(--color-text-primary)]">
                {[10, 20, 50].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
            <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded border border-[var(--color-border-card)] px-2 py-1 text-xs disabled:opacity-50">Previous</button>
            <button type="button" disabled={page >= pages} onClick={() => setPage((p) => p + 1)} className="rounded border border-[var(--color-border-card)] px-2 py-1 text-xs disabled:opacity-50">Next</button>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default function AdminMembershipsPage() {
  return (
    <div>
      <CmsManager entity="membership_tiers" title="Membership tiers" />
      <SubscriptionsListWithActions />
    </div>
  )
}
