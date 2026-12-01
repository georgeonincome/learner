'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

interface Preferences { font_size: number; reading_width: number; line_height: number; theme: string }
interface Bookmark { id: string; chapter_index: number; position: number; label: string }
interface Note { id: string; chapter_index: number; content: string }
interface Highlight { id: string; chapter_index: number; text: string; color: string }

// Match the server-side defaults in src/lib/reading.ts so the first paint does
// not jump between two different reading widths / line heights.
const DEFAULT: Preferences = { font_size: 18, reading_width: 760, line_height: 1.7, theme: 'light' }

/**
 * Reading tools are persisted per user via /api/reading/*. Preferences,
 * bookmarks, highlights and notes survive logout, refresh and device changes.
 * The toolbar is intentionally compact to preserve the reference reader layout.
 */
export function ReaderTools({
  bookId, chapterIndex, children,
}: {
  bookId: number | string
  chapterIndex: number
  children: React.ReactNode
}) {
  const [prefs, setPrefs] = useState<Preferences>(DEFAULT)
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([])
  const [notes, setNotes] = useState<Note[]>([])
  const [highlights, setHighlights] = useState<Highlight[]>([])
  const [panel, setPanel] = useState<'bookmarks' | 'highlights' | 'notes' | null>(null)
  const [noteText, setNoteText] = useState('')
  const [selection, setSelection] = useState('')
  const [message, setMessage] = useState('')
  const sessionId = useRef<string | null>(null)

  const load = useCallback(async () => {
    const [p, b, n, h] = await Promise.all([
      fetch('/api/reading/preferences'),
      fetch(`/api/reading/bookmarks?bookId=${bookId}`),
      fetch(`/api/reading/notes?bookId=${bookId}`),
      fetch(`/api/reading/highlights?bookId=${bookId}`),
    ])
    if (p.ok) setPrefs((await p.json()).preferences ?? DEFAULT)
    if (b.ok) setBookmarks((await b.json()).items ?? [])
    if (n.ok) setNotes((await n.json()).items ?? [])
    if (h.ok) setHighlights((await h.json()).items ?? [])
  }, [bookId])

  useEffect(() => {
    void load()
    // Start a reading session and record the resume position.
    void fetch('/api/reading/position', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookId, chapterIndex }),
    }).then((r) => r.json()).then((d) => { sessionId.current = d.sessionId ?? null }).catch(() => {})

    return () => {
      if (sessionId.current) {
        void fetch('/api/reading/position', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ bookId, chapterIndex, endSession: true, sessionId: sessionId.current }),
          keepalive: true,
        }).catch(() => {})
      }
    }
  }, [bookId, chapterIndex, load])

  async function updatePrefs(patch: Partial<Preferences>) {
    const next = { ...prefs, ...patch }
    setPrefs(next)
    await fetch('/api/reading/preferences', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fontSize: next.font_size, readingWidth: next.reading_width, lineHeight: next.line_height, theme: next.theme }),
    }).catch(() => {})
  }

  async function bookmark() {
    await fetch('/api/reading/bookmarks', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookId, chapterIndex, position: 0, label: `Chapter ${chapterIndex + 1}` }),
    })
    setMessage('Bookmark saved')
    await load()
  }

  async function highlight() {
    if (!selection) return
    await fetch('/api/reading/highlights', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookId, chapterIndex, text: selection, color: 'yellow' }),
    })
    setSelection('')
    window.getSelection()?.removeAllRanges()
    setMessage('Highlight saved')
    await load()
  }

  async function saveNote() {
    if (!noteText.trim()) return
    await fetch('/api/reading/notes', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookId, chapterIndex, content: noteText }),
    })
    setNoteText('')
    setMessage('Note saved')
    await load()
  }

  function onMouseUp() {
    const text = window.getSelection()?.toString().trim() ?? ''
    setSelection(text.length > 2 ? text : '')
  }

  const dark = prefs.theme === 'dark'

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2 rounded-md border border-[var(--color-border)] bg-[var(--color-light-gray)] p-2 text-[12px]">
        <button type="button" onClick={bookmark} className="rounded border border-[var(--color-border)] bg-white px-2 py-1 text-[var(--color-text-on-light)] hover:border-[var(--color-primary)]">☆ Bookmark</button>
        <button type="button" onClick={() => setPanel(panel === 'bookmarks' ? null : 'bookmarks')} className="rounded border border-[var(--color-border)] bg-white px-2 py-1 text-[var(--color-text-on-light)] hover:border-[var(--color-primary)]">Bookmarks ({bookmarks.length})</button>
        <button type="button" onClick={() => setPanel(panel === 'highlights' ? null : 'highlights')} className="rounded border border-[var(--color-border)] bg-white px-2 py-1 text-[var(--color-text-on-light)] hover:border-[var(--color-primary)]">Highlights ({highlights.length})</button>
        <button type="button" onClick={() => setPanel(panel === 'notes' ? null : 'notes')} className="rounded border border-[var(--color-border)] bg-white px-2 py-1 text-[var(--color-text-on-light)] hover:border-[var(--color-primary)]">Notes ({notes.length})</button>
        <span className="mx-1 h-4 w-px bg-[var(--color-border)]" />
        <label className="flex items-center gap-1 text-[#5b6475]">A
          <input type="range" min={12} max={28} value={prefs.font_size} onChange={(e) => updatePrefs({ font_size: Number(e.target.value) })} className="w-20" />
        </label>
        <label className="flex items-center gap-1 text-[#5b6475]">Width
          <input type="range" min={520} max={1100} step={20} value={prefs.reading_width} onChange={(e) => updatePrefs({ reading_width: Number(e.target.value) })} className="w-20" />
        </label>
        <label className="flex items-center gap-1 text-[#5b6475]">Spacing
          <input type="range" min={1.3} max={2.6} step={0.1} value={prefs.line_height} onChange={(e) => updatePrefs({ line_height: Number(e.target.value) })} className="w-20" />
        </label>
        <button type="button" onClick={() => updatePrefs({ theme: dark ? 'light' : 'dark' })} className="rounded border border-[var(--color-border)] bg-white px-2 py-1 text-[var(--color-text-on-light)] hover:border-[var(--color-primary)]">{dark ? '☀ Light' : '☾ Dark'}</button>
        {message ? <span className="text-[#0a7a42]" role="status">{message}</span> : null}
      </div>

      {selection ? (
        <button type="button" onClick={highlight} className="mb-3 rounded bg-[#fff2a8] px-3 py-1 text-[12px] text-[#5b4b00] shadow">Highlight selection</button>
      ) : null}

      {panel ? (
        <aside className="mb-5 rounded-md border border-[var(--color-border)] bg-[var(--color-light-gray)] p-3 text-[13px]">
          {panel === 'bookmarks' ? (
            <>
              <h3 className="font-semibold text-[var(--color-text-on-light)] mb-2">Your bookmarks</h3>
              {bookmarks.length ? bookmarks.map((b) => (
                <div key={b.id} className="flex items-center justify-between border-t border-[var(--color-border)] py-1.5">
                  <span>{b.label || `Chapter ${b.chapter_index + 1}`}</span>
                  <button type="button" onClick={async () => { await fetch(`/api/reading/bookmarks?id=${b.id}`, { method: 'DELETE' }); await load() }} className="text-[#e93136]">Remove</button>
                </div>
              )) : <p className="text-[#6b7280]">No bookmarks yet.</p>}
            </>
          ) : panel === 'highlights' ? (
            <>
              <h3 className="font-semibold text-[var(--color-text-on-light)] mb-2">Your highlights</h3>
              {highlights.length ? highlights.map((h) => (
                <div key={h.id} className="border-t border-[var(--color-border)] py-1.5">
                  <p className="bg-[#fff2a8] px-2 py-1 text-[#5b4b00]">“{h.text}”</p>
                  <p className="mt-1 text-[11px] text-[#6b7280]">Chapter {h.chapter_index + 1}</p>
                  <button type="button" onClick={async () => { await fetch(`/api/reading/highlights?id=${h.id}`, { method: 'DELETE' }); await load() }} className="text-[11px] text-[#e93136]">Remove</button>
                </div>
              )) : <p className="text-[#6b7280]">Select text in the chapter, then choose “Highlight selection”.</p>}
            </>
          ) : (
            <>
              <h3 className="font-semibold text-[var(--color-text-on-light)] mb-2">Your notes</h3>
              <textarea value={noteText} onChange={(e) => setNoteText(e.target.value)} rows={2} placeholder="Write a note about this chapter…" className="mb-2 w-full rounded border border-[var(--color-border)] px-2 py-1.5 text-[var(--color-text-on-light)]" />
              <button type="button" onClick={saveNote} className="rounded bg-[var(--color-primary)] px-3 py-1 text-[12px] font-semibold text-white">Save note</button>
              {notes.map((n) => (
                <div key={n.id} className="mt-2 border-t border-[var(--color-border)] py-1.5">
                  <p className="text-[var(--color-text-on-light)]">{n.content}</p>
                  <button type="button" onClick={async () => { await fetch(`/api/reading/notes?id=${n.id}`, { method: 'DELETE' }); await load() }} className="text-[11px] text-[#e93136]">Delete</button>
                </div>
              ))}
            </>
          )}
        </aside>
      ) : null}

      <div
        onMouseUp={onMouseUp}
        style={{
          fontSize: prefs.font_size,
          lineHeight: prefs.line_height,
          // Never force a 760px column inside a 344px mobile content area.
          maxWidth: `min(${prefs.reading_width}px, 100%)`,
          backgroundColor: dark ? '#0e1320' : undefined,
          color: dark ? 'var(--color-border)' : undefined,
          padding: dark ? 16 : undefined,
          borderRadius: dark ? 8 : undefined,
        }}
      >
        {children}
      </div>
    </>
  )
}
