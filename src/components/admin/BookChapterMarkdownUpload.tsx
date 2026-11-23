'use client'

import { useMemo, useState } from 'react'

type Chapter = { title?: string; body?: string; markdown?: string; html?: string; format?: string }

/**
 * Markdown chapter import for books. The file is parsed/sanitised on the server;
 * this control only merges the returned chapter into the form state, so the
 * existing "Save draft" / publish action remains the single write path.
 */
export function BookChapterMarkdownUpload({
  chaptersJson, onChange,
}: {
  chaptersJson: string
  onChange: (nextJson: string) => void
}) {
  const chapters = useMemo<Chapter[]>(() => {
    try {
      const parsed = JSON.parse(chaptersJson || '[]')
      return Array.isArray(parsed) ? parsed : []
    } catch { return [] }
  }, [chaptersJson])

  const [index, setIndex] = useState(0)
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<{ title: string; html: string; markdown: string } | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const isNew = index >= chapters.length

  async function parse() {
    if (!file) { setError('Choose a .md file first.'); return }
    setBusy(true); setError('')
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch('/api/admin/markdown/parse', { method: 'POST', body: fd })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Could not read that file.')
      setPreview({ title: String(json.title ?? ''), html: String(json.html ?? ''), markdown: String(json.markdown ?? '') })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read that file.')
    } finally { setBusy(false) }
  }

  function apply() {
    if (!preview) return
    const next = [...chapters]
    const target = isNew ? next.length : index
    // Keep every other chapter byte-for-byte; the raw markdown is the source
    // of truth and sanitised HTML is cached for the reader.
    next[target] = {
      ...(next[target] ?? {}),
      title: preview.title,
      body: preview.html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 400),
      markdown: preview.markdown, // source of truth, preserved for later edits
      html: preview.html,
      format: 'markdown',
    }
    onChange(JSON.stringify(next, null, 2))
    // Advance the selector to the newly added chapter so the next import adds
    // another chapter instead of silently replacing the one just added.
    if (isNew) setIndex(next.length)
    setError('')
    setPreview(null)
    setFile(null)
  }

  return (
    <div className="md:col-span-2 rounded-[8px] border border-[var(--color-border-card)] bg-[#f8fafc] p-4 text-sm text-[var(--color-text-on-light)]">
      <p className="mb-3 font-semibold">Import chapter from Markdown (.md)</p>
      <div className="flex flex-wrap items-center gap-2">
        <select
          aria-label="Chapter to replace"
          value={index}
          onChange={(e) => { setIndex(Number(e.target.value)); setPreview(null) }}
          className="rounded-[8px] border border-[var(--color-border-card)] bg-[var(--color-bg-surface)] px-2 py-1.5 text-sm"
        >
          {chapters.map((c, i) => <option key={i} value={i}>{i + 1}. {c.title || 'Untitled chapter'}</option>)}
          <option value={chapters.length}>+ Add as new chapter</option>
        </select>
        <input
          type="file"
          accept=".md,.markdown,text/markdown,text/plain"
          aria-label="Markdown file"
          onChange={(e) => { setFile(e.target.files?.[0] ?? null); setPreview(null); setError('') }}
          className="max-w-full text-xs"
        />
        {file ? <span className="text-xs text-[var(--color-text-muted)]">{file.name} ({(file.size / 1024).toFixed(1)} KB)</span> : null}
        <button type="button" disabled={busy || !file} onClick={parse} className="rounded-[8px] border border-[var(--color-primary)] px-3 py-1.5 text-sm text-[var(--color-primary)] disabled:opacity-50">
          {busy ? 'Reading…' : 'Parse & preview'}
        </button>
      </div>
      {error ? <p role="alert" className="mt-2 text-xs text-[var(--color-danger)]">{error}</p> : null}
      {preview ? (
        <div className="mt-3 rounded border border-[var(--color-border-card)] bg-white p-3">
          <p className="mb-2 text-xs text-[#6b7280]">Preview — {preview.title}</p>
          <div className="lena-prose reader-prose max-h-56 overflow-auto text-[14px]" dangerouslySetInnerHTML={{ __html: preview.html }} />
          <button type="button" onClick={apply} className="mt-3 rounded-[8px] bg-[var(--color-primary)] px-3 py-1.5 text-sm font-semibold text-white">
            {isNew ? 'Add chapter to form' : 'Replace chapter in form'}
          </button>
          <span className="ml-3 text-xs text-[#6b7280]">Nothing is saved until you press Save draft / Publish.</span>
        </div>
      ) : null}
    </div>
  )
}
