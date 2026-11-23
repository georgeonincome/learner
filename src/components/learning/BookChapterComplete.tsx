'use client'

import { useState } from 'react'

/** Mark a book chapter complete (reference `_chemark_done`). */
export function BookChapterComplete({ bookId, chapterIndex, initial }: { bookId: number | string; chapterIndex: number; initial: boolean }) {
  const [done, setDone] = useState(initial)
  const [saving, setSaving] = useState(false)
  async function toggle() {
    if (saving) return
    setSaving(true)
    try {
      const res = await fetch('/api/books/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookId, chapterIndex, completed: !done }),
      })
      if (res.ok) setDone(!done)
    } finally {
      setSaving(false)
    }
  }
  return (
    <button
      type="button"
      onClick={toggle}
      disabled={saving}
      aria-pressed={done}
      className={`rounded-[5px] px-5 py-2.5 text-sm font-semibold transition-colors ${
        done ? 'bg-[#3cb733] text-white' : 'bg-[#00a3ff] text-[#151515] hover:bg-[#3b3b3b] hover:text-white'
      }`}
    >
      {saving ? 'Saving…' : done ? '✓ Chapter complete' : 'Mark chapter complete'}
    </button>
  )
}
