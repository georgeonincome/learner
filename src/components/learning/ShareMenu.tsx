'use client'

import { useState } from 'react'

/** Share capability URL only after the server confirms the learner has access. */
export function ShareMenu({ courseId, lessonId, title }: { courseId: number; lessonId: string; title: string }) {
  const [url, setUrl] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function generate() {
    setBusy(true); setError('')
    const res = await fetch('/api/share/lesson', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courseId, lessonId }),
    })
    const json = await res.json().catch(() => ({}))
    if (res.ok) setUrl(`${window.location.origin}/share/${json.share.token}`)
    else setError(json.error ?? 'Could not create a share link.')
    setBusy(false)
  }

  const shareText = encodeURIComponent(`SavvyPro lesson: ${title}`)
  const shareUrl = encodeURIComponent(url)

  return (
    <div className="rounded-[10px] border border-[var(--color-border-card)] bg-[var(--color-bg-surface)] p-4">
      <button type="button" onClick={generate} disabled={busy} className="rounded-[8px] border border-[#6662ff] px-3 py-1.5 text-[13px] font-semibold text-[#6662ff] hover:bg-[#f4f4ff] disabled:opacity-60">
        {busy ? 'Creating…' : url ? 'Refresh share link' : 'Share lesson'}
      </button>
      {error ? <p role="alert" className="mt-2 text-[12px] text-[#e93136]">{error}</p> : null}
      {url ? (
        <div className="mt-3 space-y-2">
          <input readOnly value={url} aria-label="Share URL" className="w-full rounded border border-[var(--color-border)] bg-white px-2 py-1.5 text-[12px] text-[var(--color-text-on-light)]" onFocus={(e) => e.target.select()} />
          <div className="flex flex-wrap gap-2 text-[12px]">
            <button type="button" onClick={() => navigator.clipboard.writeText(url)} className="rounded border border-[#caccd6] px-2 py-1">Copy</button>
            <a target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${shareText}%20${shareUrl}`} className="rounded bg-[#25D366] px-2 py-1 text-white no-underline">WhatsApp</a>
            <a target="_blank" rel="noopener noreferrer" href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`} className="rounded bg-[#1877F2] px-2 py-1 text-white no-underline">Facebook</a>
            <a target="_blank" rel="noopener noreferrer" href={`https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}`} className="rounded bg-black px-2 py-1 text-white no-underline">X</a>
            <a target="_blank" rel="noopener noreferrer" href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`} className="rounded bg-[#0A66C2] px-2 py-1 text-white no-underline">LinkedIn</a>
          </div>
          <p className="text-[11px] text-[#6b7280]">The link opens a shared lesson page; it does not grant access to private content.</p>
        </div>
      ) : null}
    </div>
  )
}
