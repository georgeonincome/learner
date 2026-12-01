'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

/**
 * Reader chrome from the reference course-watch page
 * (READER_ENGINE_SPECIFICATION.md §3, §6, §7, §11):
 * access countdown, sidebar tabs, subtitle select, motivation popup.
 */

export function AccessCountdown({ startsAt, days }: { startsAt: string; days: number }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  const end = new Date(startsAt).getTime() + days * 86_400_000
  const remaining = Math.max(0, end - now)
  const d = Math.floor(remaining / 86_400_000)
  const h = Math.floor((remaining % 86_400_000) / 3_600_000)
  const m = Math.floor((remaining % 3_600_000) / 60_000)
  const s = Math.floor((remaining % 60_000) / 1000)
  const items = [
    { value: d, label: 'Days' },
    { value: h, label: 'Hours' },
    { value: m, label: 'Mins' },
    { value: s, label: 'Secs' },
  ]
  return (
    <div className="_couse_watch_countdown_inner mx-auto mb-8 max-w-[60%] rounded-lg bg-white p-5 text-center shadow-[0_1px_4px_rgba(0,0,0,.16)]">
      <p className="mb-5 text-base font-medium text-[var(--color-text-on-light)]">
        Your access expires in <span className="text-[var(--color-primary)]">{days} day{days === 1 ? '' : 's'}</span>
      </p>
      <div className="flex items-center justify-center gap-5 text-center">
        {items.map((it) => (
          <div key={it.label}>
            <div className="flex h-[70px] w-[70px] flex-col items-center justify-center rounded-lg bg-[var(--color-primary)]">
              <span className="text-xl font-semibold leading-tight text-white">{String(it.value).padStart(2, '0')}</span>
              <span className="text-sm leading-tight text-[var(--color-light-gray)]">{it.label}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function DownloadBox({ href, label }: { href: string; label: string }) {
  return (
    <div className="_couse_watch_countdown_inner_download mx-auto mb-5 max-w-[60%] rounded-lg bg-white p-5 text-center shadow-[0_1px_4px_rgba(0,0,0,.16)]">
      <p className="mb-5 text-base font-medium leading-[1.2] text-[var(--color-text-on-light)]">{label}</p>
      <a
        href={href}
        className="mx-auto flex h-[70px] w-[190px] items-center justify-center rounded-md bg-[var(--color-light-gray)] px-4 text-center text-base font-medium text-[var(--color-primary)] shadow-[0_1px_3px_0_rgb(0_0_0/2%),0_0_0_1px_rgba(27,31,35,.15)] hover:bg-[#e9e9e9]"
      >
        Download
      </a>
    </div>
  )
}

/**
 * Reference `_criClm_box1_vdo`: 380px (400px desktop) poster box with the theme poster
 * image, a `var(--color-bg-surface)` 80% overlay (radius 6px) and a centred 48px primary play button
 * that reveals the player on click.
 */
export function VideoPoster({
  poster,
  playing,
  onPlay,
  children,
}: {
  poster?: string
  playing: boolean
  onPlay: () => void
  children: React.ReactNode
}) {
  return (
    <div
      className="_criClm_box1_vdo relative z-[1] h-[380px] overflow-hidden rounded-md md:h-[400px]"
      style={{ backgroundImage: `url(${poster || '/assets/video-poster.png'})`, backgroundSize: 'cover', backgroundRepeat: 'no-repeat' }}
    >
      <div aria-hidden className="absolute inset-0 rounded-md bg-[var(--color-bg-surface)] opacity-80" />
      {playing ? (
        <div className="absolute inset-0">{children}</div>
      ) : (
        <button
          type="button"
          onClick={onPlay}
          aria-label="Play video"
          className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[var(--color-primary)] text-white shadow-lg transition-transform hover:scale-105"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M8 5v14l11-7z" />
          </svg>
        </button>
      )}
    </div>
  )
}

export function SidebarTabs({ tabs, active, onChange }: { tabs: string[]; active: string; onChange: (t: string) => void }) {
  return (
    <div className="course_watch_sidebar_tabs flex border-b border-[var(--color-border)]">
      {tabs.map((t) => (
        <button
          key={t}
          type="button"
          onClick={() => onChange(t)}
          aria-selected={active === t}
          className={`flex-1 border-b-2 py-2.5 text-base text-[var(--color-text-secondary)] transition-colors hover:text-[var(--color-primary)] ${
            active === t ? 'border-[var(--color-primary)] font-semibold text-[var(--color-primary)]' : 'border-transparent'
          }`}
        >
          {t}
        </button>
      ))}
    </div>
  )
}

export function SubtitleSelect({ tracks, value, onChange }: { tracks: string[]; value: string; onChange: (t: string) => void }) {
  if (!tracks.length) return null
  return (
    <label className="mb-3 flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
      <span className="font-medium">Subtitles:</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-md border border-[#caccd6] px-3 py-1.5 text-base text-[var(--color-text-on-light)]"
      >
        {tracks.map((t) => (
          <option key={t} value={t}>{t}</option>
        ))}
      </select>
    </label>
  )
}

/** Fixed dark reader header from the lesson/book reader capture. */
export function ReaderTopBar({ title, percent, closeHref }: { title: string; percent: number; closeHref: string }) {
  return (
    // Geometry and colours transcribed from the captured reader stylesheet
    // (bba21c04c9008d1b.css): ._criClmMnu — 56px, var(--color-bg-surface), padding 12px 25px;
    // ._criClmMnu_inr_logo_img — 170x33; divider var(--color-text-muted); 35px progress ring.
    <header className="fixed inset-x-0 top-0 z-30 flex h-[56px] items-center bg-[var(--color-bg-surface)] py-[12px] pl-[25px] pr-[23px] text-white">
      <Link href={closeHref} aria-label="Close reader" className="text-white no-underline">
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </Link>

      <img src="/assets/savvypro-logo.jpg" alt="SavvyPro" className="ml-[20px] h-[33px] w-[170px] max-w-[44vw] object-contain" />
      <span aria-hidden className="ml-[15px] mr-[15px] h-[33px] w-px shrink-0 bg-[var(--color-text-muted)]" />
      <h1 className="max-w-[200px] truncate text-[16px] font-medium leading-none text-white sm:max-w-[300px] lg:max-w-[400px] xl:max-w-[500px]">
        {title}
      </h1>
      <div className="ml-auto flex items-center gap-6 pl-4">
        <span
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Course progress"
          className="flex h-[35px] w-[35px] shrink-0 items-center justify-center rounded-full p-[3px]"
          style={{ background: `conic-gradient(#00a3ff ${percent * 3.6}deg, #3a4152 0deg)` }}
        >
          <span className="flex h-full w-full items-center justify-center rounded-full bg-[var(--color-bg-surface)] text-[10px] font-medium text-white">
            {percent}%
          </span>
        </span>
      </div>
    </header>
  )
}

/**
 * Fixed reader action bar. Completing posts real progress, then advances to the
 * next lesson/chapter when there is one.
 */
export function ReaderBottomBar({
  completed,
  nextHref,
  lessonId,
  courseId,
  bookId,
  chapterIndex,
  label,
}: {
  completed: boolean
  nextHref?: string
  lessonId?: string
  courseId?: number
  bookId?: number | string
  chapterIndex?: number
  label?: string
}) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  // Reference watch surface labels the final action "Complete Course".
  const actionLabel = label ?? (nextHref ? 'Complete & Continue' : 'Complete Course')

  async function complete() {
    if (busy || completed) {
      if (nextHref) router.push(nextHref)
      return
    }
    setBusy(true); setMessage('')
    try {
      if (bookId !== undefined && chapterIndex !== undefined) {
        const res = await fetch('/api/books/progress', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ bookId, chapterIndex, completed: true }),
        })
        if (!res.ok) throw new Error('Could not save chapter progress')
      } else if (lessonId) {
        const res = await fetch('/api/progress', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ lessonId, completed: true, percent: 100 }),
        })
        if (!res.ok) throw new Error('Could not save lesson progress')
        if (courseId) {
          void fetch('/api/certificates', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ courseId }),
          }).catch(() => {})
        }
      }
      if (nextHref) router.push(nextHref)
      else router.refresh()
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not save progress')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 h-[64px] bg-[var(--color-light-gray)]">
      <div className="flex h-full items-center justify-center xl:ml-[400px]">
        <div className="mx-auto flex w-full max-w-[980px] items-center justify-center">
          <button
            type="button"
            onClick={complete}
            disabled={busy}
            className="h-[38px] min-w-[200px] rounded-[5px] bg-[var(--color-primary)] px-6 text-[14px] font-semibold text-white hover:bg-[#3a34df] disabled:opacity-60"
          >
            {busy ? 'Saving…' : actionLabel}
          </button>
          {message ? <span role="status" className="ml-3 text-[12px] text-[var(--color-danger)]">{message}</span> : null}
        </div>
      </div>
    </div>
  )
}

export function MotivationPopup({ open, onClose, title }: { open: boolean; onClose: () => void; title: string }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" role="dialog" aria-modal="true" aria-label={title}>
      <div className="w-[90vw] max-w-md rounded-lg bg-white p-6 text-center shadow-xl">
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-primary)]">Motivation</p>
        <h2 className="mt-2 text-xl font-bold text-[var(--color-text-on-light)]">{title}</h2>
        <p className="mt-2 text-sm text-[var(--color-text-secondary)]">Keep going — every lesson moves you closer to the result.</p>
        <button
          type="button"
          onClick={onClose}
          className="mt-5 rounded-[5px] bg-[var(--color-primary)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#3a34df]"
        >
          Continue
        </button>
      </div>
    </div>
  )
}
