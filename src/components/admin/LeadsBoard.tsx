'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'

/**
 * CRM lead pipeline board (Master Spec Part 11).
 * Lists leads, filters by stage/search, shows pipeline stats, and lets staff
 * create a lead, move it through stages, assign it, set a follow-up date and
 * record activity notes. All data comes from the server via /api/leads.
 */

const STAGES = [
  'new',
  'contacted',
  'qualified',
  'consultation_booked',
  'proposal_sent',
  'negotiation',
  'won',
  'lost',
] as const

const STAGE_LABELS: Record<string, string> = {
  new: 'New',
  contacted: 'Contacted',
  qualified: 'Qualified',
  consultation_booked: 'Consultation booked',
  proposal_sent: 'Proposal sent',
  negotiation: 'Negotiation',
  won: 'Won',
  lost: 'Lost',
}

const STAGE_VARIANT: Record<string, 'default' | 'secondary' | 'success' | 'warning' | 'danger'> = {
  new: 'default',
  contacted: 'secondary',
  qualified: 'secondary',
  consultation_booked: 'warning',
  proposal_sent: 'warning',
  negotiation: 'warning',
  won: 'success',
  lost: 'danger',
}

interface LeadNote {
  id: string
  lead_id: string
  author_id: string | null
  kind: string
  body: string
  created_at: string
}

interface Lead {
  id: string
  name: string
  email: string
  phone: string
  business: string
  country: string
  source: string
  interest: string
  budget: string
  stage: string
  status: string
  assigned_to: string | null
  follow_up_date: string | null
  value: number
  notes: string
  created_at: string
  updated_at: string
  converted_at: string | null
}

interface Stats {
  total: number
  open: number
  won: number
  lost: number
  pipelineValue: number
  wonValue: number
  byStage: Record<string, number>
}

function money(n: number): string {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n || 0)
}

function fmtDate(s?: string | null): string {
  if (!s) return '—'
  const d = new Date(s)
  return Number.isNaN(d.getTime()) ? s : d.toLocaleDateString()
}

const EMPTY_FORM = {
  name: '',
  email: '',
  phone: '',
  business: '',
  country: '',
  source: 'manual',
  interest: '',
  budget: '',
  value: '',
  assigned_to: '',
  follow_up_date: '',
  notes: '',
}

export default function LeadsBoard() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [stats, setStats] = useState<Stats | null>(null)
  const [stage, setStage] = useState('all')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const [selected, setSelected] = useState<Lead | null>(null)
  const [notes, setNotes] = useState<LeadNote[]>([])
  const [noteBody, setNoteBody] = useState('')
  const [detailLoading, setDetailLoading] = useState(false)

  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const qs = new URLSearchParams()
      if (stage !== 'all') qs.set('stage', stage)
      if (search) qs.set('search', search)
      const [leadsRes, statsRes] = await Promise.all([
        fetch(`/api/leads?${qs.toString()}`, { cache: 'no-store' }),
        fetch('/api/leads?stage=all&status=all&limit=500', { cache: 'no-store' }),
      ])
      if (!leadsRes.ok) throw new Error('Failed to load leads')
      const data = await leadsRes.json()
      setLeads(data.items ?? [])
      // Derive stats client-side from the full open+closed set.
      const all: Lead[] = (await statsRes.json()).items ?? []
      setStats(computeStats(all))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load leads')
    } finally {
      setLoading(false)
    }
  }, [stage, search])

  useEffect(() => {
    const t = setTimeout(load, search ? 250 : 0)
    return () => clearTimeout(t)
  }, [load, search])

  const openLead = useCallback(async (lead: Lead) => {
    setSelected(lead)
    setNotes([])
    setNoteBody('')
    setDetailLoading(true)
    try {
      const res = await fetch(`/api/leads/${lead.id}`, { cache: 'no-store' })
      if (res.ok) {
        const data = await res.json()
        setSelected(data.lead)
        setNotes(data.notes ?? [])
      }
    } catch {
      /* keep the summary lead */
    } finally {
      setDetailLoading(false)
    }
  }, [])

  const patchLead = useCallback(
    async (id: string, patch: Record<string, unknown>) => {
      setSaving(true)
      setError('')
      try {
        const res = await fetch(`/api/leads/${id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(patch),
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || 'Update failed')
        setNotice('Lead updated')
        await load()
        if (selected?.id === id) await openLead(data.lead)
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Update failed')
      } finally {
        setSaving(false)
      }
    },
    [load, openLead, selected],
  )

  const addNote = useCallback(async () => {
    if (!selected || !noteBody.trim()) return
    setSaving(true)
    try {
      const res = await fetch(`/api/leads/${selected.id}/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body: noteBody.trim() }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to add note')
      setNoteBody('')
      await openLead(selected)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to add note')
    } finally {
      setSaving(false)
    }
  }, [selected, noteBody, openLead])

  const createLead = useCallback(async () => {
    setSaving(true)
    setError('')
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          value: form.value ? Number(form.value) : undefined,
          assigned_to: form.assigned_to || undefined,
          follow_up_date: form.follow_up_date || undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to create lead')
      setNotice('Lead created')
      setShowCreate(false)
      setForm(EMPTY_FORM)
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create lead')
    } finally {
      setSaving(false)
    }
  }, [form, load])

  useEffect(() => {
    if (!notice) return
    const t = setTimeout(() => setNotice(''), 2500)
    return () => clearTimeout(t)
  }, [notice])

  const stageCounts = stats?.byStage ?? {}

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-xl font-bold text-slate-900">Leads &amp; pipeline</h1>
          <p className="mt-1 text-sm text-slate-500">Capture, qualify and convert prospective customers.</p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setShowCreate(true)}>
          + New lead
        </Button>
      </div>

      {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">{error}</div>}
      {notice && <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-2 text-sm text-green-700">{notice}</div>}

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Open leads" value={String(stats?.open ?? 0)} />
        <StatCard label="Pipeline value" value={money(stats?.pipelineValue ?? 0)} />
        <StatCard label="Won" value={String(stats?.won ?? 0)} accent="text-green-600" />
        <StatCard label="Won value" value={money(stats?.wonValue ?? 0)} accent="text-green-600" />
      </div>

      {/* Stage filter */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setStage('all')}
          className={`rounded-full px-3 py-1 text-xs font-medium ${stage === 'all' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
        >
          All ({stats?.open ?? 0})
        </button>
        {STAGES.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStage(s)}
            className={`rounded-full px-3 py-1 text-xs font-medium ${stage === s ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
          >
            {STAGE_LABELS[s]} ({stageCounts[s] ?? 0})
          </button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
        {/* List */}
        <Card className="overflow-hidden">
          <div className="border-b border-slate-100 p-3">
            <Input
              placeholder="Search name, email, business or phone…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {loading ? (
            <div className="p-8 text-center text-sm text-slate-400">Loading…</div>
          ) : leads.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-400">No leads match this view.</div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {leads.map((l) => (
                <li key={l.id}>
                  <button
                    type="button"
                    onClick={() => openLead(l)}
                    className={`flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-slate-50 ${selected?.id === l.id ? 'bg-indigo-50' : ''}`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-semibold text-slate-800">{l.name || l.email}</span>
                        <Badge variant={STAGE_VARIANT[l.stage] ?? 'default'}>{STAGE_LABELS[l.stage] ?? l.stage}</Badge>
                      </div>
                      <p className="truncate text-xs text-slate-500">
                        {l.business ? `${l.business} · ` : ''}
                        {l.email}
                        {l.country ? ` · ${l.country}` : ''}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-slate-700">{l.value ? money(l.value) : '—'}</div>
                      {l.follow_up_date && <div className="text-[11px] text-amber-600">Follow up {fmtDate(l.follow_up_date)}</div>}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Detail */}
        <Card className="h-fit p-4">
          {!selected ? (
            <p className="py-8 text-center text-sm text-slate-400">Select a lead to see details and activity.</p>
          ) : (
            <div className="space-y-4" key={selected.id}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-heading text-base font-bold text-slate-900">{selected.name || selected.email}</h2>
                  <p className="text-xs text-slate-500">{selected.email}</p>
                </div>
                <button type="button" className="text-xs text-slate-400 hover:text-slate-600" onClick={() => setSelected(null)}>
                  Close
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <Field label="Stage">
                  <select
                    className="w-full rounded-md border border-slate-200 px-2 py-1 text-xs"
                    value={selected.stage}
                    disabled={saving}
                    onChange={(e) => patchLead(selected.id, { stage: e.target.value })}
                  >
                    {STAGES.map((s) => (
                      <option key={s} value={s}>
                        {STAGE_LABELS[s]}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Status">
                  <select
                    className="w-full rounded-md border border-slate-200 px-2 py-1 text-xs"
                    value={selected.status}
                    disabled={saving}
                    onChange={(e) => patchLead(selected.id, { status: e.target.value })}
                  >
                    <option value="open">Open</option>
                    <option value="archived">Archived</option>
                  </select>
                </Field>
                <Field label="Value (USD)">
                  <Input
                    type="number"
                    className="h-7 text-xs"
                    defaultValue={selected.value || ''}
                    onBlur={(e) => {
                      const v = Number(e.target.value)
                      if (v !== selected.value) patchLead(selected.id, { value: v })
                    }}
                  />
                </Field>
                <Field label="Follow-up date">
                  <Input
                    type="date"
                    className="h-7 text-xs"
                    defaultValue={selected.follow_up_date ?? ''}
                    onBlur={(e) => patchLead(selected.id, { follow_up_date: e.target.value || null })}
                  />
                </Field>
              </div>

              <div className="text-xs text-slate-600">
                <p><span className="text-slate-400">Source:</span> {selected.source || '—'}</p>
                {selected.business && <p><span className="text-slate-400">Business:</span> {selected.business}</p>}
                {selected.country && <p><span className="text-slate-400">Country:</span> {selected.country}</p>}
                {selected.interest && <p><span className="text-slate-400">Interest:</span> {selected.interest}</p>}
                {selected.assigned_to && <p><span className="text-slate-400">Assigned to:</span> {selected.assigned_to}</p>}
                <p><span className="text-slate-400">Created:</span> {fmtDate(selected.created_at)}</p>
              </div>

              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Activity</h3>
                {detailLoading ? (
                  <p className="text-xs text-slate-400">Loading…</p>
                ) : notes.length === 0 ? (
                  <p className="text-xs text-slate-400">No activity yet.</p>
                ) : (
                  <ul className="space-y-2">
                    {notes.map((n) => (
                      <li key={n.id} className="rounded-md bg-slate-50 px-2 py-1.5 text-xs text-slate-600">
                        <span className="font-medium text-slate-500">{n.kind}</span> · {fmtDate(n.created_at)}
                        <p className="mt-0.5 text-slate-700">{n.body}</p>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="mt-2 flex gap-2">
                  <Input
                    placeholder="Add a note…"
                    className="h-8 text-xs"
                    value={noteBody}
                    onChange={(e) => setNoteBody(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') addNote()
                    }}
                  />
                  <Button size="sm" variant="outline" disabled={saving || !noteBody.trim()} onClick={addNote}>
                    Add
                  </Button>
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Create modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl">
            <h2 className="font-heading text-lg font-bold text-slate-900">New lead</h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Field label="Name"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
              <Field label="Email *"><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
              <Field label="Phone"><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
              <Field label="Business"><Input value={form.business} onChange={(e) => setForm({ ...form, business: e.target.value })} /></Field>
              <Field label="Country"><Input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} /></Field>
              <Field label="Source"><Input value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} /></Field>
              <Field label="Value (USD)"><Input type="number" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} /></Field>
              <Field label="Follow-up date"><Input type="date" value={form.follow_up_date} onChange={(e) => setForm({ ...form, follow_up_date: e.target.value })} /></Field>
            </div>
            <div className="mt-3">
              <Field label="Interest / notes">
                <textarea
                  className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </Field>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setShowCreate(false)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" disabled={saving || !form.email} onClick={createLead}>
                {saving ? 'Saving…' : 'Create lead'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return (
    <Card className="p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</p>
      <p className={`mt-1 font-heading text-xl font-bold ${accent ?? 'text-slate-900'}`}>{value}</p>
    </Card>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-slate-400">{label}</span>
      {children}
    </label>
  )
}

function computeStats(all: Lead[]): Stats {
  const byStage: Record<string, number> = {}
  let open = 0
  let won = 0
  let lost = 0
  let pipelineValue = 0
  let wonValue = 0
  for (const l of all) {
    if (l.status === 'archived') continue
    byStage[l.stage] = (byStage[l.stage] ?? 0) + 1
    if (l.stage === 'won') {
      won += 1
      wonValue += l.value || 0
    } else if (l.stage === 'lost') {
      lost += 1
    } else {
      open += 1
      pipelineValue += l.value || 0
    }
  }
  return { total: all.length, open, won, lost, pipelineValue, wonValue, byStage }
}