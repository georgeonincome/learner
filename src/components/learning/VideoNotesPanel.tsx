'use client'

import { useCallback, useEffect, useState } from 'react'
import { formatTime } from '@/lib/transcript'

interface VideoNote {
  id: string
  lesson_id: string
  time_sec: number
  text: string
  created_at: string
}

/** Timestamped notes for video/audio lessons, persisted per student and lesson. */
export function VideoNotesPanel({
  lessonId, currentTime, onSeek, canSeek,
}: {
  lessonId: string
  currentTime: number
  onSeek: (seconds: number) => void
  canSeek: boolean
}) {
  const [notes, setNotes] = useState<VideoNote[]>([])
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<string | null>(null)
  const [editText, setEditText] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    const res = await fetch(`/api/lesson-notes?lessonId=${encodeURIComponent(lessonId)}`, { cache: 'no-store' })
    if (res.ok) setNotes((await res.json()).items ?? [])
    else setError('Could not load your notes.')
    setLoading(false)
  }, [lessonId])

  useEffect(() => { void load() }, [load])

  async function save() {
    if (!text.trim()) return
    const res = await fetch('/api/lesson-notes', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lessonId, timeSec: Math.floor(currentTime), text }),
    })
    if (res.ok) { setText(''); setError(''); await load() }
    else setError('Could not save note.')
  }

  async function remove(id: string) {
    const res = await fetch(`/api/lesson-notes/${encodeURIComponent(id)}`, { method: 'DELETE' })
    if (res.ok) await load(); else setError('Could not delete note.')
  }

  async function update(id: string) {
    if (!editText.trim()) return
    const res = await fetch(`/api/lesson-notes/${encodeURIComponent(id)}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: editText }),
    })
    if (res.ok) { setEditing(null); setEditText(''); await load() }
    else setError('Could not update note.')
  }

  return (
    <div className="flex h-full flex-col p-3">
      {canSeek ? (
        <div className="mb-3 rounded-[6px] border border-[#e6e6e6] bg-[var(--color-light-gray)] p-2">
          <p className="mb-2 text-[11px] text-[#6b7280]">New note at {formatTime(currentTime)}</p>
          <textarea rows={2} value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a note at this moment…" className="w-full rounded border border-[#caccd6] bg-white px-2 py-1.5 text-[13px] text-[var(--color-text-on-light)]" />
          <button type="button" onClick={save} className="mt-2 rounded-[8px] bg-[#6662ff] px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-[#3a34df]">Save note</button>
        </div>
      ) : (
        <p className="mb-3 text-[12px] text-[#6b7280]">Timestamped notes are available for uploaded video and audio lessons.</p>
      )}
      {error ? <p role="alert" className="mb-2 text-[12px] text-[#e93136]">{error}</p> : null}
      {loading ? <p className="text-[13px] text-[#6b7280]">Loading notes…</p> : notes.length === 0 ? (
        <p className="text-[13px] text-[#6b7280]">No notes yet.</p>
      ) : (
        <ul className="m-0 flex-1 list-none space-y-2 overflow-auto">
          {notes.map((note) => (
            <li key={note.id} className="rounded-[6px] border border-[#e6e6e6] p-2">
              {editing === note.id ? (
                <>
                  <textarea rows={2} value={editText} onChange={(e) => setEditText(e.target.value)} className="w-full rounded border border-[#caccd6] px-2 py-1 text-[13px] text-[var(--color-text-on-light)]" />
                  <div className="mt-1 flex gap-3 text-[12px]">
                    <button type="button" onClick={() => update(note.id)} className="text-[#6662ff]">Save</button>
                    <button type="button" onClick={() => setEditing(null)} className="text-[#6b7280]">Cancel</button>
                  </div>
                </>
              ) : (
                <>
                  <button type="button" disabled={!canSeek} onClick={() => onSeek(note.time_sec)} className="text-left text-[13px] text-[var(--color-text-on-light)] disabled:cursor-not-allowed">
                    <span className="mr-2 font-mono text-[11px] text-[#6662ff]">{formatTime(note.time_sec)}</span>{note.text}
                  </button>
                  <div className="mt-1 flex gap-3 text-[12px]">
                    <button type="button" onClick={() => { setEditing(note.id); setEditText(note.text) }} className="text-[#6662ff]">Edit</button>
                    <button type="button" onClick={() => remove(note.id)} className="text-[#e93136]">Delete</button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
