'use client'

import { useCallback, useEffect, useState } from 'react'
import { BookChapterMarkdownUpload } from './BookChapterMarkdownUpload'
import { PricingModeFields, loadPricing, syncPricing, EMPTY_PRICING, type PricingValue } from './PricingModeField'

/**
 * Generic CMS manager (M4). Turso-backed CRUD via /api/admin/cms/[entity] with
 * draft/publish/schedule, duplicate, delete, revision restore, and per-item SEO.
 * Replaces the in-memory adminStore (audit G/F2). Field sets are per-entity.
 */
type Field = { key: string; label: string; type: 'text' | 'textarea' | 'number' | 'select' | 'json'; options?: string[]; placeholder?: string }

const FIELDS: Record<string, Field[]> = {
  courses: [
    { key: 'title', label: 'Title', type: 'text' }, { key: 'slug', label: 'Slug', type: 'text' },
    { key: 'category', label: 'Category', type: 'text' }, { key: 'short_description', label: 'Short description', type: 'textarea' },
    { key: 'description', label: 'Description', type: 'textarea' }, { key: 'course_type', label: 'Type', type: 'select', options: ['SINGLE', 'BUNDLE'] },
    { key: 'course_level', label: 'Level', type: 'text' }, { key: 'language', label: 'Language', type: 'text' },
    { key: 'progressive_mode', label: 'Sequential unlock (0/1)', type: 'number' },
    { key: 'cover_media_id', label: 'Cover media ID (upload in Media Library, then Copy ID)', type: 'text' },
    { key: 'preview_video', label: 'Preview video URL', type: 'text' },
    { key: 'max_enrollments', label: 'Max enrolments', type: 'number' },
    { key: 'enrollment_days', label: 'Access days', type: 'number' },
    { key: 'learning_list', label: 'What you’ll learn (JSON array)', type: 'json' }, { key: 'includes_list', label: 'Includes (JSON array)', type: 'json' },
    { key: 'bundle_course_ids', label: 'Bundle member course IDs (JSON array, for BUNDLE)', type: 'json' },
    { key: 'instructor_ids', label: 'Instructor IDs (JSON array)', type: 'json' },
    { key: 'guarantee_text', label: 'Guarantee text', type: 'textarea' },
    { key: 'faq', label: 'FAQ (JSON array [{question,answer}])', type: 'json' },
  ],
  books: [
    { key: 'title', label: 'Title', type: 'text' }, { key: 'slug', label: 'Slug', type: 'text' },
    { key: 'author', label: 'Author', type: 'text' }, { key: 'category', label: 'Category', type: 'text' },
    { key: 'description', label: 'Description', type: 'textarea' }, { key: 'format', label: 'Format', type: 'select', options: ['ebook', 'audiobook', 'pdf'] },
    { key: 'pages', label: 'Pages', type: 'number' }, { key: 'preview_chapters', label: 'Preview chapters', type: 'number' },
    { key: 'access', label: 'Access', type: 'select', options: ['free', 'purchase', 'membership'] },
    { key: 'cover_media_id', label: 'Cover media ID', type: 'text' },
    { key: 'file_media_id', label: 'Book file media ID (upload in Media Library)', type: 'text' },
    { key: 'chapters', label: 'Chapters (JSON [{title,body}])', type: 'json' },
  ],
  blog_posts: [
    { key: 'title', label: 'Title', type: 'text' }, { key: 'slug', label: 'Slug', type: 'text' },
    { key: 'excerpt', label: 'Excerpt', type: 'textarea' }, { key: 'category_id', label: 'Category id', type: 'number' },
    { key: 'author', label: 'Author', type: 'text' }, { key: 'body', label: 'Body (HTML)', type: 'textarea' },
  ],
  pages: [
    { key: 'title', label: 'Title', type: 'text' }, { key: 'slug', label: 'Slug', type: 'text' },
    { key: 'template', label: 'Template', type: 'select', options: ['blocks', 'home', 'path-landing', 'legal', 'lead-magnet', 'form'] },
    { key: 'blocks', label: 'Compiled blocks (JSON)', type: 'json' },
  ],
  membership_tiers: [
    { key: 'name', label: 'Name', type: 'text' }, { key: 'slug', label: 'Slug', type: 'text' },
    { key: 'description', label: 'Description', type: 'textarea' }, { key: 'price_usd', label: 'Price USD', type: 'number' },
    { key: 'price_zmw', label: 'Price ZMW', type: 'number' }, { key: 'interval', label: 'Interval', type: 'select', options: ['month', 'year', 'one_time'] },
    { key: 'features', label: 'Features (JSON array)', type: 'json' },
  ],
  community_spaces: [
    { key: 'name', label: 'Name', type: 'text' }, { key: 'slug', label: 'Slug', type: 'text' },
    { key: 'tagline', label: 'Tagline', type: 'text' }, { key: 'description', label: 'Description', type: 'textarea' },
    { key: 'access', label: 'Access', type: 'select', options: ['free', 'paid', 'membership'] },
    { key: 'member_count', label: 'Display member count', type: 'number' },
    { key: 'channels', label: 'Channels (JSON array)', type: 'json' },
    { key: 'cover_media_id', label: 'Cover media ID', type: 'text' },
  ],
  testimonials: [
    { key: 'name', label: 'Name', type: 'text' }, { key: 'role', label: 'Role', type: 'text' },
    { key: 'quote', label: 'Quote', type: 'textarea' }, { key: 'result', label: 'Result', type: 'text' }, { key: 'position', label: 'Position', type: 'number' },
  ],
}

const SEO_FIELDS: Field[] = [
  { key: 'seo_title', label: 'SEO title', type: 'text' }, { key: 'seo_description', label: 'SEO description', type: 'textarea' },
  { key: 'og_image', label: 'OG image URL', type: 'text' }, { key: 'canonical', label: 'Canonical URL', type: 'text' },
]

// NOT NULL numeric columns must never be sent as `null` from a blank form.
// Sensible defaults let an administrator create a book/course/tier without
// knowing the database constraints.
const NUMERIC_DEFAULTS: Record<string, number> = {
  progressive_mode: 0, pages: 0, preview_chapters: 1, price_usd: 0, price_zmw: 0,
  position: 0, duration_sec: 0, max_enrollments: 0, category_id: 0,
}

function toForm(item: any, fields: Field[]): Record<string, string> {
  const f: Record<string, string> = {}
  for (const fld of fields) {
    const v = item?.[fld.key]
    if (v == null) {
      f[fld.key] = fld.type === 'number' && !item && fld.key in NUMERIC_DEFAULTS
        ? String(NUMERIC_DEFAULTS[fld.key]) : ''
    } else {
      f[fld.key] = fld.type === 'json' && typeof v === 'string' ? v : String(v)
    }
  }
  return f
}
function fromForm(form: Record<string, string>, fields: Field[]): Record<string, any> {
  const out: Record<string, any> = {}
  for (const fld of fields) {
    const raw = form[fld.key]
    if (raw === '' || raw == null) {
      if (fld.type === 'number' && fld.key in NUMERIC_DEFAULTS) out[fld.key] = NUMERIC_DEFAULTS[fld.key]
      else if (fld.type !== 'number') out[fld.key] = ''
      continue
    }
    if (fld.type === 'number') out[fld.key] = Number(raw)
    else if (fld.type === 'json') { try { out[fld.key] = JSON.parse(raw) } catch { out[fld.key] = raw } }
    else out[fld.key] = raw
  }
  return out
}

const inputCls = 'w-full rounded-[8px] border border-[var(--color-border-card)] bg-white px-3 py-2 text-sm text-[var(--color-text-on-light)] outline-none focus:border-[var(--color-primary)]'
const btnPrimary = 'rounded-[8px] bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] disabled:opacity-60 text-white text-sm font-medium px-4 py-2 cursor-pointer'
const btnGhost = 'rounded-[8px] border border-[var(--color-border-card)] text-[var(--color-text-primary)] text-sm px-3 py-1.5 hover:border-[var(--color-primary)] cursor-pointer'

// Explicit product states an administrator can switch between. Anything other
// than 'published' is hidden from the public site.
const STATUS_OPTIONS = ['draft', 'published', 'unpublished', 'archived', 'scheduled']

// Entities that are sold (and therefore carry a pricing mode). The value is the
// `prices.entity_type` used by the commerce engine.
const PRICE_ENTITY_TYPE: Record<string, string> = {
  courses: 'course', books: 'book', products: 'product', programs: 'program',
}
const statusSelectCls = 'rounded-[8px] border border-[var(--color-border-card)] bg-white px-2 py-1.5 text-xs font-medium text-[var(--color-text-primary)] outline-none focus:border-[var(--color-primary)] cursor-pointer disabled:opacity-60'
function statusColor(s?: string): string {
  if (s === 'published') return 'text-[var(--color-success)]'
  if (s === 'scheduled') return 'text-[var(--color-warning)]'
  if (s === 'unpublished' || s === 'archived') return 'text-[var(--color-danger)]'
  return 'text-[var(--color-text-muted)]'
}
const statusLabel = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export function CmsManager({ entity, title }: { entity: string; title: string }) {
  const fields = FIELDS[entity] ?? [{ key: 'title', label: 'Title', type: 'text' as const }, { key: 'slug', label: 'Slug', type: 'text' as const }]
  const [items, setItems] = useState<any[]>([])
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [total, setTotal] = useState(0)
  const [pages, setPages] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState<any | null>(null)
  const [form, setForm] = useState<Record<string, string>>({})
  const [revisions, setRevisions] = useState<any[]>([])
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const [scheduleAt, setScheduleAt] = useState('')
  const [pricing, setPricing] = useState<PricingValue>(EMPTY_PRICING)
  const priceEntityType = PRICE_ENTITY_TYPE[entity]
  const [selected, setSelected] = useState<Set<any>>(new Set())

  async function bulkStatus(status: string) {
    if (!selected.size) return
    setBusy(true); setMsg('')
    try {
      let done = 0
      for (const id of selected) {
        const r = await fetch(`/api/admin/cms/${entity}/${id}`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'set-status', status }),
        })
        if (r.ok) done++
      }
      setMsg(`${done} of ${selected.size} item(s) set to ${status}.`)
      setSelected(new Set()); await load()
    } finally { setBusy(false) }
  }

  const load = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const r = await fetch(`/api/admin/cms/${entity}?drafts=1&page=${page}&pageSize=${pageSize}`, { cache: 'no-store' })
      const data = await r.json()
      if (r.status === 403) {
        setError('You do not have permission to view this content.')
        setItems([]); setTotal(0); setPages(0)
      } else if (!r.ok) {
        setError(data.error ?? 'Could not load content.')
        setItems([]); setTotal(0); setPages(0)
      } else {
        setItems(data.items ?? [])
        setTotal(Number(data.total ?? 0))
        setPages(Number(data.pages ?? 0))
      }
    } catch {
      setError('Network error while loading content.')
    } finally {
      setLoading(false)
    }
  }, [entity, page, pageSize])
  useEffect(() => { void load() }, [load])
  useEffect(() => { setPage(1) }, [entity, pageSize])

  function startNew() { setEditing({}); setForm(toForm({}, [...fields, ...SEO_FIELDS])); setRevisions([]); setMsg(''); setPricing({ ...EMPTY_PRICING }) }
  async function startEdit(item: any) {
    setEditing(item); setForm(toForm(item, [...fields, ...SEO_FIELDS])); setMsg('')
    if (priceEntityType) setPricing(item?.id != null ? await loadPricing(priceEntityType, item.id) : { ...EMPTY_PRICING })
    const r = await fetch(`/api/admin/cms/${entity}/${item.id}`)
    if (r.ok) setRevisions((await r.json()).revisions ?? [])
  }
  async function save() {
    setBusy(true); setMsg('')
    // Never persist malformed JSON: parse() silently falls back to [] when
    // reading chapters/blocks, which would look like a successful save while
    // destroying the chapter list in the reader.
    for (const fld of fields.filter((f) => f.type === 'json')) {
      const raw = form[fld.key]
      if (raw && raw.trim()) {
        try { JSON.parse(raw) } catch {
          setMsg(`${fld.label} must be valid JSON. Nothing was saved.`)
          setBusy(false)
          return
        }
      }
    }
    const data = fromForm(form, [...fields, ...SEO_FIELDS])
    const required = fields.filter((f) => f.key === 'title' || f.key === 'slug' || f.key === 'name')
    if (required.some((f) => !String(data[f.key] ?? '').trim())) {
      setMsg('Title and slug (or name) are required. Nothing was saved.')
      setBusy(false)
      return
    }
    try {
      const r = editing?.id
        ? await fetch(`/api/admin/cms/${entity}/${editing.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        : await fetch(`/api/admin/cms/${entity}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error || 'Save failed')
      // Persist the pricing mode (paid / free / pay-what-you-want) for sellable
      // entities. A pricing failure must not lose the saved content, so it is
      // reported separately.
      let pricingError = ''
      const savedId = j.item?.id ?? editing?.id
      if (priceEntityType && savedId != null) {
        try { await syncPricing(priceEntityType, savedId, pricing) }
        catch (e) { pricingError = e instanceof Error ? e.message : 'Content saved, but pricing failed.' }
      }
      setMsg(pricingError ? `Saved. ${pricingError}` : 'Saved.')
      setEditing(null); setPage(1); await load()
    } catch (e) { setMsg(e instanceof Error ? e.message : 'Save failed') } finally { setBusy(false) }
  }
  async function action(id: any, action: string, extra: Record<string, any> = {}) {
    setBusy(true); setMsg('')
    try {
      const r = await fetch(`/api/admin/cms/${entity}/${id}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, ...extra }) })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error || 'Action failed')
      setMsg(`${action} done.`); setPage(1); await load(); if (editing?.id === id) setEditing(null)
    } catch (e) { setMsg(e instanceof Error ? e.message : 'Action failed') } finally { setBusy(false) }
  }
  async function remove(id: any) {
    if (!confirm('Delete this item?')) return
    setBusy(true)
    await fetch(`/api/admin/cms/${entity}/${id}`, { method: 'DELETE' })
    setEditing(null); setPage(1); await load(); setBusy(false)
  }
  // Change a product's status (draft / published / unpublished / archived /
  // scheduled) without closing the editor.
  async function setStatus(id: any, status: string) {
    setBusy(true); setMsg('')
    try {
      const r = await fetch(`/api/admin/cms/${entity}/${id}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'set-status', status }),
      })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error || 'Status change failed')
      setMsg(`Status changed to ${status}.`)
      if (editing?.id === id) setEditing({ ...editing, status })
      await load()
    } catch (e) { setMsg(e instanceof Error ? e.message : 'Status change failed') } finally { setBusy(false) }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <h2 className="font-heading font-bold text-2xl text-[var(--color-text-on-light)]">{title} <span className="text-sm text-[var(--color-text-muted)]">({total})</span></h2>
        <button type="button" className={btnPrimary} onClick={startNew}>+ New</button>
      </div>
      {msg ? <p role="status" className="text-sm text-[var(--color-primary-text)] mb-4">{msg}</p> : null}
      {!editing && selected.size > 0 ? (
        <div className="mb-4 flex flex-wrap items-center gap-2 rounded-[8px] border border-[var(--color-primary)] bg-[#efefff] px-3 py-2 text-sm">
          <span className="font-medium text-[var(--color-text-on-light)]">{selected.size} selected</span>
          <button type="button" disabled={busy} onClick={() => void bulkStatus('published')} className={btnGhost}>Publish</button>
          <button type="button" disabled={busy} onClick={() => void bulkStatus('draft')} className={btnGhost}>Draft</button>
          <button type="button" disabled={busy} onClick={() => void bulkStatus('archived')} className={btnGhost}>Archive</button>
          <button type="button" onClick={() => setSelected(new Set())} className="ml-auto text-xs text-[var(--color-text-muted)]">Clear</button>
        </div>
      ) : null}

      {editing ? (
        <div className="rounded-[10px] border border-[var(--color-border-card)] bg-[var(--color-bg-surface)] p-6 mb-8">
          <h3 className="font-heading font-bold text-lg text-[var(--color-text-on-light)] mb-4">{editing.id ? `Edit #${editing.id}` : 'New item'}</h3>
          <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
            {fields.map((f) => (
              <label key={f.key} className={f.type === 'textarea' || f.type === 'json' ? 'md:col-span-2' : ''}>
                <span className="block text-sm text-[var(--color-text-secondary)] mb-1">{f.label}</span>
                {f.type === 'textarea' || f.type === 'json' ? (
                  <textarea rows={f.type === 'json' ? 5 : 4} className={inputCls} value={form[f.key] ?? ''} placeholder={f.placeholder} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
                ) : f.type === 'select' ? (
                  <select className={inputCls} value={form[f.key] ?? ''} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}>
                    <option value="">—</option>{f.options?.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                ) : (
                  <input type={f.type === 'number' ? 'number' : 'text'} className={inputCls} value={form[f.key] ?? ''} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
                )}
              </label>
            ))}
          </div>
          {priceEntityType ? (
            <PricingModeFields value={pricing} onChange={setPricing} />
          ) : null}
          {entity === 'books' ? (
            <div className="mt-4">
              <BookChapterMarkdownUpload
                chaptersJson={form.chapters ?? '[]'}
                onChange={(nextJson) => setForm((current) => ({ ...current, chapters: nextJson }))}
              />
            </div>
          ) : null}
          <details className="mt-4">
            <summary className="text-sm text-[var(--color-text-secondary)] cursor-pointer">SEO fields</summary>
            <div className="grid gap-4 grid-cols-1 md:grid-cols-2 mt-3">
              {SEO_FIELDS.map((f) => (
                <label key={f.key} className={f.type === 'textarea' ? 'md:col-span-2' : ''}>
                  <span className="block text-sm text-[var(--color-text-secondary)] mb-1">{f.label}</span>
                  {f.type === 'textarea'
                    ? <textarea rows={2} className={inputCls} value={form[f.key] ?? ''} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
                    : <input className={inputCls} value={form[f.key] ?? ''} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />}
                </label>
              ))}
            </div>
          </details>
          <div className="flex gap-2 flex-wrap mt-6 items-center">
            <button type="button" className={btnPrimary} disabled={busy} onClick={save}>Save draft</button>
            {editing.id ? (
              <>
                <label className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
                  Status
                  <select
                    className={statusSelectCls}
                    value={editing.status ?? 'draft'}
                    disabled={busy}
                    onChange={(e) => setStatus(editing.id, e.target.value)}
                  >
                    {STATUS_OPTIONS.map((o) => <option key={o} value={o}>{statusLabel(o)}</option>)}
                  </select>
                </label>
                <button type="button" className={btnGhost} disabled={busy} onClick={() => action(editing.id, 'publish')}>Publish</button>
                <input type="datetime-local" className={inputCls + ' max-w-[220px]'} value={scheduleAt} onChange={(e) => setScheduleAt(e.target.value)} />
                <button type="button" className={btnGhost} disabled={busy || !scheduleAt} onClick={() => action(editing.id, 'schedule', { publishAt: new Date(scheduleAt).toISOString() })}>Schedule</button>
                <button type="button" className={btnGhost} disabled={busy} onClick={() => action(editing.id, 'duplicate')}>Duplicate</button>
                <button type="button" className={btnGhost} disabled={busy} onClick={() => remove(editing.id)}>Delete</button>
              </>
            ) : null}
            <button type="button" className={btnGhost} onClick={() => setEditing(null)}>Cancel</button>
          </div>
          {revisions.length ? (
            <div className="mt-6">
              <p className="text-sm text-[var(--color-text-secondary)] mb-2">Revision history</p>
              <ul className="space-y-1 list-none p-0 m-0">
                {revisions.map((rv) => (
                  <li key={rv.id} className="flex items-center gap-3 text-sm text-[var(--color-text-muted)]">
                    <span>v{rv.version} · {rv.author} · {new Date(rv.created_at).toLocaleString()}</span>
                    <button type="button" className={btnGhost} disabled={busy} onClick={() => action(editing.id, 'restore', { version: rv.version })}>Restore</button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      ) : null}

      {loading ? (
        <p className="text-[var(--color-text-muted)] text-sm py-8 text-center">Loading…</p>
      ) : error ? (
        <p role="alert" className="text-sm text-red-500 py-8 text-center">{error}</p>
      ) : (
        <>
          <div className="space-y-2">
            {items.map((it) => (
              <div key={it.id} className="flex items-center justify-between gap-3 rounded-[10px] border border-[var(--color-border-card)] bg-[var(--color-bg-surface)] p-4">
                <input type="checkbox" aria-label={`Select ${it.title ?? it.name ?? it.id}`} checked={selected.has(it.id)} onChange={() => {
                  const next = new Set(selected)
                  next.has(it.id) ? next.delete(it.id) : next.add(it.id)
                  setSelected(next)
                }} className="accent-[var(--color-primary)]" />
                <div className="min-w-0 flex-1">
                  <p className="text-[var(--color-text-primary)] font-medium truncate">{it.title ?? it.name ?? it.question ?? `#${it.id}`}</p>
                  <p className="text-xs text-[var(--color-text-muted)] truncate">#{it.id} · {it.slug ?? ''} · <span className={statusColor(it.status)}>{it.status ?? '—'}</span></p>
                </div>
                <div className="flex gap-2 shrink-0 items-center">
                  <button type="button" className={btnGhost} onClick={() => startEdit(it)}>Edit</button>
                  <select
                    aria-label={`Status for ${it.title ?? it.name ?? it.id}`}
                    className={statusSelectCls}
                    value={it.status ?? 'draft'}
                    disabled={busy}
                    onChange={(e) => setStatus(it.id, e.target.value)}
                  >
                    {STATUS_OPTIONS.map((o) => <option key={o} value={o}>{statusLabel(o)}</option>)}
                  </select>
                </div>
              </div>
            ))}
            {!items.length ? <p className="text-[var(--color-text-muted)] text-sm py-8 text-center">No items yet.</p> : null}
          </div>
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
        </>
      )}
    </div>
  )
}
