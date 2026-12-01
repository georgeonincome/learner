'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import type { TranscriptCue } from '@/lib/transcript'
import { formatTime } from '@/lib/transcript'

/** Reference transcript interface: search, timestamped cues, active cue, seek. */
export function TranscriptPanel({
  cues, currentTime, onSeek, canSeek,
}: {
  cues: TranscriptCue[]
  currentTime: number
  onSeek: (seconds: number) => void
  canSeek: boolean
}) {
  const [query, setQuery] = useState('')
  const [autoScroll, setAutoScroll] = useState(true)
  const activeRef = useRef<HTMLButtonElement | null>(null)
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? cues.filter((c) => c.text.toLowerCase().includes(q)) : cues
  }, [cues, query])
  const activeIndex = filtered.findIndex((c) => currentTime >= c.start && currentTime < (c.end || c.start + 5))
  useEffect(() => {
    if (!autoScroll || activeIndex < 0) return
    activeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [autoScroll, activeIndex])

  if (!cues.length) {
    return (
      <div className="p-5 text-center text-[13px] text-[#6b7280]">
        No transcript is available for this lesson.
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-[#e6e6e6] p-3">
        <input
          type="search" value={query} onChange={(e) => setQuery(e.target.value)}
          placeholder="Search transcript" aria-label="Transcript search"
          className="h-[41px] w-full rounded-[6px] border border-[#caccd6] bg-transparent px-3 text-[14px] text-[var(--color-text-on-light)] outline-none focus:border-[#6662ff]"
        />
        <label className="mt-2 flex items-center gap-2 text-[12px] text-[#5b6475]">
          <input type="checkbox" checked={autoScroll} onChange={(e) => setAutoScroll(e.target.checked)} /> Auto scroll
        </label>
      </div>
      <ul className="m-0 flex-1 list-none space-y-1 overflow-auto p-2">
        {filtered.length === 0 ? (
          <li className="p-3 text-center text-[13px] text-[#6b7280]">No matching transcript lines.</li>
        ) : filtered.map((cue, i) => {
          const active = currentTime >= cue.start && currentTime < (cue.end || cue.start + 5)
          return (
            <li key={i}>
              <button
                type="button"
                ref={active ? activeRef : undefined}
                disabled={!canSeek}
                onClick={() => onSeek(cue.start)}
                className={`w-full rounded-[6px] px-2 py-1.5 text-left text-[13px] leading-snug ${active ? 'bg-[#e0dfff] text-[var(--color-text-on-light)]' : 'text-[#4b5563] hover:bg-[var(--color-light-gray)]'} disabled:cursor-not-allowed disabled:opacity-60`}
              >
                <span className="mr-2 font-mono text-[11px] text-[#6662ff]">{formatTime(cue.start)}</span>
                <span>{cue.text}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
