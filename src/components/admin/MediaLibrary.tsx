'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

/** Media library (M4): list + upload via /api/admin/media (local or Cloudinary driver). */
export function MediaLibrary() {
  const [items, setItems] = useState<any[]>([])
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [total, setTotal] = useState(0)
  const [pages, setPages] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const load = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const r = await fetch(`/api/admin/media?page=${page}&pageSize=${pageSize}`, { cache: 'no-store' })
      const data = await r.json()
      if (r.status === 403) {
        setError('You do not have permission to view the media library.')
        setItems([]); setTotal(0); setPages(0)
      } else if (!r.ok) {
        setError(data.error ?? 'Could not load media.')
        setItems([]); setTotal(0); setPages(0)
      } else {
        setItems(data.items ?? [])
        setTotal(Number(data.total ?? 0))
        setPages(Number(data.pages ?? 0))
      }
    } catch {
      setError('Network error while loading media.')
    } finally {
      setLoading(false)
    }
  }, [page, pageSize])

  useEffect(() => { void load() }, [load])

  async function upload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setBusy(true); setMsg('')
    const fd = new FormData()
    fd.append('file', file)
    try {
      const r = await fetch('/api/admin/media', { method: 'POST', body: fd })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error || 'Upload failed')
      setMsg(`Uploaded: ${j.item.url}`)
      setPage(1) // newest item is first; make it visible on the current list
      await load()
    } catch (err) { setMsg(err instanceof Error ? err.message : 'Upload failed') }
    finally { setBusy(false); if (fileRef.current) fileRef.current.value = '' }
  }
  async function copy(url: string) { await navigator.clipboard.writeText(url).catch(() => {}); setMsg(`Copied ${url}`) }
  async function remove(id: string, filename: string) {
    if (!window.confirm(`Delete “${filename}”? This removes the file and cannot be undone.`)) return
    setMsg('')
    try {
      const r = await fetch(`/api/admin/media?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
      const j = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(j.error || 'Delete failed')
      setMsg(`Deleted: ${filename}`)
      await load()
    } catch (err) { setMsg(err instanceof Error ? err.message : 'Delete failed') }
  }

  return (
    <div className="rounded-[10px] border border-[var(--color-border-card)] bg-[var(--color-bg-surface)] p-6 mt-8">
      <h3 className="font-heading font-bold text-lg text-[var(--color-text-on-light)] mb-4">Media library <span className="text-sm font-normal text-[var(--color-text-muted)]">({total})</span></h3>
      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <input ref={fileRef} type="file" onChange={upload} disabled={busy} className="text-sm text-[var(--color-text-secondary)]" />
        {busy ? <span className="text-sm text-[var(--color-text-muted)]">Uploading…</span> : null}
      </div>
      {msg ? <p role="status" className="text-sm text-[var(--color-primary-text)] mb-3 break-all">{msg}</p> : null}
      {loading ? (
        <p className="text-sm text-[var(--color-text-muted)]">Loading…</p>
      ) : error ? (
        <p role="alert" className="text-sm text-red-500">{error}</p>
      ) : (
        <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
          {items.map((m) => (
            <div key={m.id} className="rounded-[8px] border border-[var(--color-border-card)] p-2">
              {m.mime?.startsWith('image/') ? (
                <img src={m.url} alt={m.filename} className="w-full h-24 object-cover rounded-[6px] mb-2" />
              ) : (
                <div className="w-full h-24 flex items-center justify-center rounded-[6px] bg-[var(--color-bg-surface-elevated)] text-xs text-[var(--color-text-muted)] mb-2 uppercase">{m.mime?.split('/')[1] ?? 'file'}</div>
              )}
              <p className="text-xs text-[var(--color-text-secondary)] truncate">{m.filename}</p>
              <div className="mt-1 flex gap-3 flex-wrap">
                <button type="button" onClick={() => copy(m.url)} className="text-xs text-[var(--color-primary-text)] hover:underline cursor-pointer">Copy URL</button>
                <button type="button" onClick={() => copy(String(m.id))} className="text-xs text-[var(--color-primary-text)] hover:underline cursor-pointer">Copy ID</button>
                <button type="button" onClick={() => remove(String(m.id), m.filename)} className="text-xs text-[var(--color-danger)] hover:underline cursor-pointer">Delete</button>
              </div>
            </div>
          ))}
          {!items.length ? <p className="text-sm text-[var(--color-text-muted)] col-span-full">No media yet. Upload covers, PDFs, audio or video.</p> : null}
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
