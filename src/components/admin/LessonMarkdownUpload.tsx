'use client'

import { useState } from 'react'

export interface LessonMarkdownPreview {
  title: string
  markdown: string
  html: string
  filename: string
  size: number
}

/**
 * Markdown (.md) import for course lessons in text mode. The file is parsed
 * and sanitised on the server; this control only merges the returned values
 * into the lesson form so the CMS save remains the single write path.
 */
export function LessonMarkdownUpload({
  lessonTitle,
  onApply,
}: {
  lessonTitle?: string
  onApply: (preview: LessonMarkdownPreview) => void
}) {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<LessonMarkdownPreview | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function parse() {
    if (!file) { setError('Choose a .md file first.'); return }
    setBusy(true); setError(''); setPreview(null)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch('/api/admin/markdown/parse', { method: 'POST', body: fd })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Could not read that file.')
      setPreview({
        title: String(json.title ?? ''),
        markdown: String(json.markdown ?? ''),
        html: String(json.html ?? ''),
        filename: String(json.filename ?? file.name),
        size: Number(json.size ?? file.size),
      })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read that file.')
    } finally { setBusy(false) }
  }

  function apply() {
    if (!preview) return
    onApply(preview)
    setPreview(null); setFile(null); setError('')
  }

  return (
    <div className="md:col-span-2 rounded-[8px] border border-[var(--color-border-card)] bg-[#f8fafc] p-4 text-sm text-[var(--color-text-on-light)]">
      <p className="mb-1 font-semibold">Import lesson text from Markdown (.md / .markdown)</p>
      <p className="mb-3 text-xs text-[var(--color-text-muted)]">
        The raw Markdown is stored as the source of truth and a sanitised HTML copy is generated for the reader. Nothing is saved until you press &ldquo;Save lesson content&rdquo;.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="file"
          accept=".md,.markdown,text/markdown,text/plain"
          aria-label="Markdown lesson file"
          onChange={(e) => { setFile(e.target.files?.[0] ?? null); setPreview(null); setError('') }}
          className="max-w-full text-xs"
        />
        {file ? <span className="text-xs text-[var(--color-text-muted)]">{file.name} ({(file.size / 1024).toFixed(1)} KB)</span> : null}
        <button type="button" disabled={busy || !file} onClick={parse}
          className="rounded-[8px] border border-[var(--color-primary)] px-3 py-1.5 text-sm text-[var(--color-primary)] disabled:opacity-50">
          {busy ? 'Reading…' : 'Parse & preview'}
        </button>
      </div>
      {error ? <p role="alert" className="mt-2 text-xs text-[var(--color-danger)]">{error}</p> : null}
      {preview ? (
        <div className="mt-3 rounded border border-[var(--color-border-card)] bg-white p-3">
          <p className="mb-2 text-xs text-[#6b7280]">
            Preview — {preview.title || lessonTitle || 'Untitled'} · {preview.size} bytes
          </p>
          <div className="reader-prose lena-prose max-h-56 overflow-auto text-[14px]" dangerouslySetInnerHTML={{ __html: preview.html }} />
          <button type="button" onClick={apply}
            className="mt-3 rounded-[8px] bg-[var(--color-primary)] px-3 py-1.5 text-sm font-semibold text-white">
            Apply to this lesson
          </button>
          <span className="ml-3 text-xs text-[#6b7280]">Then press &ldquo;Save lesson content&rdquo; to persist.</span>
        </div>
      ) : null}
    </div>
  )
}