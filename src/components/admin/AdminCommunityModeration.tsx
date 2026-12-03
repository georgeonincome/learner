'use client'

import { useCallback, useEffect, useState } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'

interface Report {
  id: string
  post_id: string
  space_id: number
  reporter_uid: string
  reason: string
  details: string
  status: string
  action: string
  created_at: string
  resolved_by: string | null
  resolved_at: string | null
  post_title?: string
  post_author?: string
}

function fmt(s?: string | null) {
  if (!s) return '—'
  const d = new Date(s)
  return Number.isNaN(d.getTime()) ? s : d.toLocaleString()
}

/** Moderation queue: post reports filed by members, resolved by admins. */
export function AdminCommunityModeration() {
  const [status, setStatus] = useState<'open' | 'resolved' | 'all'>('open')
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`/api/community/reports?status=${status}`, { cache: 'no-store' })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Failed to load reports')
      setReports(data.reports ?? [])
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load reports')
    } finally {
      setLoading(false)
    }
  }, [status])

  useEffect(() => { void load() }, [load])

  async function resolve(id: string, action: 'removed' | 'kept') {
    setBusyId(id)
    setError('')
    try {
      const res = await fetch(`/api/community/reports/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Failed to resolve report')
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to resolve report')
    } finally {
      setBusyId(null)
    }
  }

  const openCount = reports.filter((r) => r.status === 'open').length

  return (
    <Card className="mt-6 p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-lg font-bold text-slate-900">Moderation queue</h2>
          <p className="text-sm text-slate-500">Post reports filed by community members.</p>
        </div>
        <div className="flex gap-1 rounded-lg bg-slate-100 p-1">
          {(['open', 'resolved', 'all'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatus(s)}
              className={`rounded-md px-3 py-1 text-xs font-medium capitalize ${
                status === s ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">{error}</div>
      ) : null}

      {loading ? (
        <p className="py-6 text-center text-sm text-slate-400">Loading…</p>
      ) : reports.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-400">
          {status === 'open' ? 'No open reports — the queue is clear.' : 'No reports to show.'}
        </p>
      ) : (
        <ul className="space-y-3">
          {reports.map((r) => (
            <li key={r.id} className="rounded-xl border border-slate-200 p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-medium text-slate-900">
                    {r.post_title || '(removed post)'}
                    <span className="ml-2 rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                      space {r.space_id}
                    </span>
                  </p>
                  <p className="text-xs text-slate-500">
                    by {r.post_author || 'unknown'} · reported by {r.reporter_uid} · {fmt(r.created_at)}
                  </p>
                </div>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  r.status === 'open' ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'
                }`}>
                  {r.status}{r.action ? ` · ${r.action}` : ''}
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-700"><span className="font-medium">Reason:</span> {r.reason}</p>
              {r.details ? <p className="mt-1 text-sm text-slate-600">{r.details}</p> : null}
              {r.status === 'open' ? (
                <div className="mt-3 flex gap-2">
                  <Button size="sm" variant="danger" disabled={busyId === r.id} onClick={() => resolve(r.id, 'removed')}>
                    {busyId === r.id ? 'Working…' : 'Remove post'}
                  </Button>
                  <Button size="sm" variant="outline" disabled={busyId === r.id} onClick={() => resolve(r.id, 'kept')}>
                    Keep post
                  </Button>
                </div>
              ) : (
                <p className="mt-2 text-xs text-slate-400">
                  Resolved by {r.resolved_by || '—'} · {fmt(r.resolved_at)}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
      {status === 'open' && openCount > 0 ? (
        <p className="mt-3 text-xs text-slate-400">{openCount} open report{openCount === 1 ? '' : 's'}.</p>
      ) : null}
    </Card>
  )
}