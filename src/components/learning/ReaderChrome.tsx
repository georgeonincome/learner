'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { TOGGLE_SVG } from './toggle-svg'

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

/** Fixed dark reader header, 1:1 from the captured `course_watch_topbar`
 *  (bg-ezy-gray-900, 56px, back/close X, logo, divider, course name, 36px ring). */
export function ReaderTopBar({ title, percent, closeHref }: { title: string; percent: number; closeHref: string }) {
  return (
    <header
      aria-label="Course watch topbar"
      className="sticky top-0 z-[200] w-full"
    >
      <div className="course_watch_topbar flex h-[var(--course-watch-topbar-height)] w-full items-center overflow-hidden bg-ezy-gray-900 px-[8px] py-[8px] lg:px-6">
        <div aria-label="Close cta" className="mr-[8px] flex items-center xl:mr-6">
          <Link href={closeHref} title="Back" className="group inline-flex h-8 w-8 items-center justify-center">
            <svg fill="none" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24px" height="24px" className="h-5 w-5 fill-white group-hover:fill-white/80">
              <path d="M 4.7070312 3.2929688 L 3.2929688 4.7070312 L 10.585938 12 L 3.2929688 19.292969 L 4.7070312 20.707031 L 12 13.414062 L 19.292969 20.707031 L 20.707031 19.292969 L 13.414062 12 L 20.707031 4.7070312 L 19.292969 3.2929688 L 12 10.585938 L 4.7070312 3.2929688 z" />
            </svg>
          </Link>
        </div>
        <div className="scrollbar_sm flex grow items-center gap-x-5 overflow-x-auto">
          <div className="flex w-full items-center justify-between gap-x-5">
            <div className="flex items-center">
              <div aria-label="Logo" className="course_watch_logo_wrapper">
                <Link href="/" className="course_watch_logo_link">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/assets/savvypro-logo.jpg" alt="Dark logo" className="course_watch_logo hidden h-9 max-w-44 cursor-pointer object-contain xl:block" />
                </Link>
              </div>
              <div className="ant-divider ant-divider-vertical mx-6 hidden h-[33px] border-ezy-gray-500 xl:block" role="separator" />
              <h3
                aria-label="Course name"
                title={title}
                className="max-w-[180px] overflow-hidden text-ellipsis whitespace-nowrap text-sm font-medium leading-none text-white lg:max-w-[500px] lg:text-lg"
              >
                {title}
              </h3>
            </div>
          </div>
          <div className="flex items-center">
            <div className="ml-[20px] lg:ml-8">
              <div className="ant-progress ant-progress-circle ant-progress-status-success ant-progress-show-info ant-progress-default [&>*>*]:!text-white" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label="Course progress">
                <div className="ant-progress-inner" style={{ width: 36, height: 36, fontSize: '11.4px' }}>
                  <svg className="ant-progress-circle" viewBox="0 0 100 100" width="36" height="36">
                    <circle
                      className="ant-progress-circle-trail"
                      r="46" cx="50" cy="50" strokeLinecap="round" strokeWidth="8"
                      style={{ stroke: 'rgba(255,255,255,0.27)', strokeDasharray: '289.027px, 289.027', strokeDashoffset: 0, transform: 'rotate(-90deg)', transformOrigin: '50% 50%', fillOpacity: 0 }}
                    />
                    <circle
                      className="ant-progress-circle-path"
                      r="46" cx="50" cy="50" strokeLinecap="round" strokeWidth="8" opacity="1"
                      style={{ stroke: 'var(--ezyPrimary25)', strokeDasharray: '289.027px, 289.027', strokeDashoffset: 289.027 * (1 - Math.min(100, Math.max(0, percent)) / 100), transform: 'rotate(-90deg)', transformOrigin: '50% 50%', transition: 'stroke-dashoffset 0.3s, stroke-dasharray 0.3s, stroke 0.3s', fillOpacity: 0 }}
                    />
                  </svg>
                  <span className="ant-progress-text" style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', color: '#fff' }}>{percent}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}

/**
 * Reference course-watch bottom action bar — transcribed 1:1 from the captured
 * DOM (watch-49802 / watch-15481). For an in-progress lesson the primary button
 * is `_btn_complete _btn1` "Complete & Continue"; once complete it becomes
 * `_btn_incomplete _btn1` "Mark Incomplete". Secondary `_view_content_btn _btn2`
 * "View course". A `Curriculum Button Toggle` ("Hide Bar" / "Show Bar") sits at
 * the bottom-right (`z-[5]`, bg-ezy-primary).
 */
export function ReaderBottomBar({
  completed,
  nextHref,
  lessonId,
  courseId,
  bookId,
  chapterIndex,
  label,
  showCurriculumToggle = true,
  sidebarCollapsed = false,
  title = '',
}: {
  completed: boolean
  nextHref?: string
  lessonId?: string
  courseId?: number
  bookId?: number | string
  chapterIndex?: number
  label?: string
  showCurriculumToggle?: boolean
  /** Sidebar state — the bar width tracks the sidebar (23.75rem when open). */
  sidebarCollapsed?: boolean
  /** Course/lesson title used by the completion review popup. */
  title?: string
}) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [okMsg, setOkMsg] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [reviewOpen, setReviewOpen] = useState(false)
  // Reference: in-progress => "Complete & Continue" (_btn_complete);
  // completed => "Mark Incomplete" (_btn_incomplete).
  const isComplete = !!label ? completed : completed
  // Reference label is always "Complete & Continue" (never "Complete & Finish");
  // completed lessons show "Mark Incomplete". On the final lesson the reference
  // marks complete, unlocks the certificate (when present) and opens the
  // "Provide your review and ratings" popup (reviewTrigger: COMPLETED).
  const actionLabel = label ?? (isComplete ? 'Mark Incomplete' : 'Complete & Continue')

  async function complete() {
    if (busy) return
    const nextCompleted = !completed
    setBusy(true); setMessage('')
    try {
      if (bookId !== undefined && chapterIndex !== undefined) {
        const res = await fetch('/api/books/progress', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ bookId, chapterIndex, completed: nextCompleted }),
        })
        if (!res.ok) throw new Error('Could not save chapter progress')
      } else if (lessonId) {
        const res = await fetch('/api/progress', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ lessonId, completed: nextCompleted, percent: nextCompleted ? 100 : 0 }),
        })
        if (!res.ok) throw new Error('Could not save lesson progress')
        // On the final lesson the certificate is issued synchronously so we can
        // take the learner straight to it instead of leaving them confused on a
        // finished lesson. (Intermediate lessons issue fire-and-forget.)
        if (nextCompleted && courseId && !nextHref) {
          const certRes = await fetch('/api/certificates', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ courseId }),
          }).catch(() => null)
          const certJson = certRes?.ok ? await certRes.json().catch(() => null) : null
          const slug = certJson?.certificate?.slug
          setOkMsg(true)
          setMessage(slug ? 'Course complete — opening your certificate…' : 'Course complete — congratulations!')
          setReviewOpen(true)
          // Give the completion state a beat to paint, then hand off to the
          // certificate page (or the dashboard list when no certificate exists).
          setTimeout(() => router.push(slug ? `/certificate/${slug}` : '/dashboard/certificates'), 1200)
          return
        }
        if (nextCompleted && courseId) {
          void fetch('/api/certificates', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ courseId }),
          }).catch(() => {})
        }
      }
      if (nextCompleted && nextHref) router.push(nextHref)
      else router.refresh()
    } catch (err) {
      setOkMsg(false)
      setMessage(err instanceof Error ? err.message : 'Could not save progress')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <div
        aria-label="Student Course Curriculum Button"
        className={`web-student-bottom-bar fixed bottom-0 right-0 z-[4] min-h-[4.625rem] w-full transform transition-all duration-300 ease-in-out ${
          hidden ? 'pointer-events-none translate-y-full opacity-0' : 'translate-y-0 opacity-100'
        } ${sidebarCollapsed ? 'xl:w-full' : 'xl:w-[calc(100%-23.75rem)]'}`}
      >
        <div className="_video_btn_grp">
          <div className="_video_btn_grp_inr">
            <div className="_dis_flex flex-column justify-content-center w-full">
              <div className="flex w-full justify-center gap-2">
                <div className="_dis_flex flex-column justify-content-center">
                  <button
                    type="button"
                    onClick={complete}
                    disabled={busy}
                    className={`ant-btn ant-btn-default ${completed ? '_btn_incomplete' : '_btn_complete'} _btn1`}
                  >
                    <span>{busy ? 'Saving…' : actionLabel}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        {message ? (
          <span role="status" className={`absolute left-1/2 top-1 -translate-x-1/2 text-[12px] ${okMsg ? 'text-[#3cb733]' : 'text-[var(--color-danger)]'}`}>{message}</span>
        ) : null}
      </div>
      {showCurriculumToggle ? (
        <div
          aria-label="Curriculum Button Toggle"
          className="fixed bottom-0 right-0 z-[5] flex w-max cursor-pointer items-center justify-center bg-ezy-primary !px-2 transition-all duration-300 hover:bg-ezy-primary-hover max-md:min-h-6 max-md:rounded-tl-md md:min-h-[4.625rem] md:min-w-[8rem] md:!px-3"
          onClick={() => setHidden((h) => !h)}
        >
          <p className="flex items-center text-white max-md:text-sm">
            <span
              className="mr-1 flex text-base md:text-2xl"
              style={{ transform: hidden ? 'rotate(-90deg)' : 'rotate(90deg)', transition: 'transform 0.5s ease-in-out' }}
              dangerouslySetInnerHTML={{ __html: TOGGLE_SVG }}
            />{hidden ? 'Show Bar' : 'Hide Bar'}
          </p>
        </div>
      ) : null}
      <CompletionReviewPopup
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        title={title}
        courseId={courseId}
        onSubmitted={() => { setOkMsg(true); setMessage('Thank you for your review!') }}
      />
    </>
  )
}

/**
 * Reference "Provide your review and ratings" modal — shown on lesson
 * completion when a review is configured (reviewTrigger: COMPLETED) and on the
 * final lesson. Transcribed from the captured ant-design modal.
 */
export function CompletionReviewPopup({ open, onClose, title, courseId, onSubmitted }: {
  open: boolean; onClose: () => void; title: string; courseId?: number; onSubmitted?: () => void
}) {
  const [stars, setStars] = useState(0)
  const [body, setBody] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  if (!open) return null
  const STAR = '<svg viewBox="64 64 896 896" focusable="false" data-icon="star" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M908.1 353.1l-253.9-36.9L540.7 86.1c-3.1-6.3-8.2-11.4-14.5-14.5-15.8-7.8-35-1.3-42.9 14.5L369.8 316.2l-253.9 36.9c-7 1-13.4 4.3-18.3 9.3a32.05 32.05 0 00.6 45.3l183.7 179.1-43.4 252.9a31.95 31.95 0 0046.4 33.7L512 754l227.1 119.4c6.2 3.3 13.4 4.4 20.3 3.2 17.4-3 29.1-19.5 26.1-36.9l-43.4-252.9 183.7-179.1c5-4.9 8.3-11.3 9.3-18.3 2.7-17.5-9.5-33.7-27-36.3z"></path></svg>'

  async function submit() {
    if (!stars) { setError('Choose a star rating first.'); return }
    if (!courseId) { onSubmitted?.(); onClose(); return }
    setBusy(true); setError('')
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseId, rating: stars, body }),
      })
      if (!res.ok) { const j = await res.json().catch(() => ({})); throw new Error(j.error ?? 'Could not submit your review.') }
      onSubmitted?.(); onClose()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not submit your review.')
    } finally { setBusy(false) }
  }
  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/40" role="dialog" aria-modal="true" aria-label="Provide your review and ratings">
      <div className="ant-modal w-[90vw] max-w-md rounded-lg bg-white shadow-xl">
        <div className="ant-modal-content p-5">
          <button type="button" aria-label="Close" onClick={onClose} className="ant-modal-close absolute right-3 top-3 text-[#999]">×</button>
          <div className="ant-modal-header">
            <div className="ant-modal-title"><h4 className="text-[24px] font-bold text-ezy-gray-750 max-md:text-base">Provide your review and ratings</h4></div>
          </div>
          <div className="ant-modal-body py-4">
            <form className="ant-form ant-form-vertical">
              <h3 className="mb-[14px] text-xl font-semibold text-ezy-gray-750 max-md:text-base">Review Our Course <span className="text-red-500">*</span></h3>
              <div className="ant-form-item course_watch_form_in_modal">
                <div className="ant-row ant-form-item-row">
                  <div className="ant-col ant-form-item-control">
                    <div className="ant-form-item-control-input">
                      <div className="ant-form-item-control-input-content">
                        <ul className="ant-rate flex gap-1 text-3xl" role="radiogroup" aria-label="Rating">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <li
                              key={n}
                              role="radio"
                              aria-checked={stars === n}
                              aria-label={`${n} star${n > 1 ? 's' : ''}`}
                              onClick={() => setStars(n)}
                              className={`ant-rate-star cursor-pointer ${n <= stars ? 'ant-rate-star-full text-[#faad14]' : 'text-[#e8e8e8]'}`}
                              dangerouslySetInnerHTML={{ __html: STAR }}
                            />
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <label className="mt-3 block">
                <span className="block text-xs text-[var(--color-text-secondary-on-light)] mb-1">Written review (optional)</span>
                <textarea rows={3} className="ant-input w-full" value={body} onChange={(e) => setBody(e.target.value)} placeholder="Share what you thought of the course…" />
              </label>
            </form>
            {error ? <p role="alert" className="mt-2 text-xs text-[var(--color-danger)]">{error}</p> : null}
            <p className="mt-2 text-[12px] text-[#5b6475]">You are rating: {title}</p>
          </div>
          <div className="ant-modal-footer flex justify-end gap-2">
            <button type="button" onClick={onClose} className="ant-btn ant-btn-default ezy_btn_secondary"><span>Cancel</span></button>
            <button type="button" disabled={busy} onClick={submit} className="ant-btn ant-btn-primary ezy_btn_primary"><span>{busy ? 'Submitting…' : 'Create Review'}</span></button>
          </div>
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
