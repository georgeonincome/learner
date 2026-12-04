'use client'

import { useMemo, useState } from 'react'
import { normalizeVideoUrl } from '@/lib/video'

/**
 * Advanced video-URL field for the curriculum editor. An administrator can
 * paste a link from ANY supported source (YouTube, Vimeo, Wistia, Loom,
 * Google Drive, HLS .m3u8, or a direct .mp4/.webm file). The field:
 *  - auto-detects the provider and shows a badge,
 *  - normalises the link to a playable URL,
 *  - shows a live preview (thumbnail for YouTube, embedded player otherwise),
 *  - blocks obviously invalid input.
 * The raw pasted URL is stored; the reader normalises it again at play time.
 */
const inputCls = 'rounded-[8px] border border-[var(--color-border-card)] bg-white px-3 py-2 text-sm text-[var(--color-text-on-light)] outline-none focus:border-[var(--color-primary)] w-full'

const PROVIDER_STYLES: Record<string, string> = {
  YouTube: 'bg-[#ff0000] text-white',
  Vimeo: 'bg-[#1ab7ea] text-white',
  Wistia: 'bg-[#54acf2] text-white',
  Loom: 'bg-[#625df5] text-white',
  'Google Drive': 'bg-[#0f9d58] text-white',
  HLS: 'bg-[#6b7280] text-white',
  'Video file': 'bg-[#101b2f] text-white',
  'Direct URL': 'bg-[#6b7280] text-white',
}

export function VideoUrlInput({ value, onChange }: { value?: string; onChange: (v: string) => void }) {
  const [touched, setTouched] = useState(false)
  const normalized = useMemo(() => normalizeVideoUrl(value), [value])
  const invalid = touched && !!value?.trim() && !normalized

  return (
    <div className="md:col-span-2">
      <div className="mb-1 flex items-center justify-between gap-2">
        <span className="block text-xs text-[var(--color-text-secondary-on-light)]">Video URL <span className="text-[var(--color-text-muted)]">(YouTube · Vimeo · Wistia · Loom · Google Drive · HLS · MP4 — paste any link)</span></span>
        {normalized ? (
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${PROVIDER_STYLES[normalized.provider] ?? 'bg-gray-200 text-black'}`}>{normalized.provider}</span>
        ) : null}
      </div>
      <input
        className={inputCls + (invalid ? ' border-[var(--color-danger)]' : '')}
        placeholder="https://www.youtube.com/watch?v=…  or  https://…/lesson.mp4"
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        onBlur={() => setTouched(true)}
      />
      {invalid ? (
        <p className="mt-1 text-[11px] text-[var(--color-danger)]">Not a recognised video link. Paste a full http(s) URL.</p>
      ) : normalized ? (
        <div className="mt-2 overflow-hidden rounded-[8px] border border-[var(--color-border-card)] bg-black">
          {normalized.kind === 'embed' ? (
            <iframe className="w-full aspect-video" src={normalized.src} title="Video preview" allowFullScreen allow="accelerometer; autoplay; encrypted-media; picture-in-picture" />
          ) : (
            <video className="w-full aspect-video" src={normalized.src} controls preload="metadata" />
          )}
        </div>
      ) : (
        <p className="mt-1 text-[11px] text-[var(--color-text-muted)]">Paste a video link to see a preview.</p>
      )}
    </div>
  )
}