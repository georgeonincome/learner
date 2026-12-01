'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

export interface WatchLesson {
  id: number
  title: string
  lesson_type: string
}

export interface WatchChapter {
  id: number
  title: string
  lessons: WatchLesson[]
}

interface Props {
  chapters: WatchChapter[]
  activeLessonId: number
  completedIds: Set<string>
  percent: number
  courseId: number | string
  basePath: string
  description?: string
  hrefTemplate?: string
  /** When supplied, a working Notes tab is shown for this book. */
  notesBookId?: number | string
}

/**
 * Reference reader sidebar, transcribed from the captured watch stylesheet:
 * antd-style tabs, light chapter headers (var(--color-light-gray), 16px), timeline lesson rows
 * (padding 12px 7px 12px 53px), green completion checks and a green progress
 * ring. Below 1280px the same panel becomes an off-canvas drawer.
 */
export function WatchSidebar({
  chapters, activeLessonId, completedIds, percent, courseId, basePath, hrefTemplate, notesBookId,
}: Props) {
  const [open, setOpen] = useState<Record<number, boolean>>(() => {
    const initial: Record<number, boolean> = {}
    for (const c of chapters) initial[c.id] = activeLessonId < 0 || c.lessons.some((l) => l.id === activeLessonId)
    return initial
  })
  const [drawer, setDrawer] = useState(false)
  const [tab, setTab] = useState<'content' | 'notes'>('content')
  const [query, setQuery] = useState('')
  const [notes, setNotes] = useState<{ id: string; chapter_index: number; content: string }[]>([])

  useEffect(() => {
    if (tab !== 'notes' || notesBookId === undefined) return
    void fetch(`/api/reading/notes?bookId=${encodeURIComponent(String(notesBookId))}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((d) => setNotes(d.items ?? []))
      .catch(() => setNotes([]))
  }, [tab, notesBookId])

  const all = chapters.flatMap((c) => c.lessons)
  const done = all.filter((l) => completedIds.has(String(l.id))).length
  const visible = (lesson: WatchLesson) => !query.trim() || lesson.title.toLowerCase().includes(query.trim().toLowerCase())

  const body = (
    <nav aria-label="Course content" className="bg-white">
      {/* antd-style tab strip: `course_watch_sidebar_tabs` in the reference JS */}
      <div className="flex h-[46px] items-stretch border-b border-[#e8e8e8] bg-white">
        <button
          type="button"
          onClick={() => setTab('content')}
          className={`relative flex-1 text-[15px] ${tab === 'content' ? 'font-semibold text-[#6662ff]' : 'font-medium text-[#4c4c4b]'}`}
        >
          Course content
          {tab === 'content' ? <span aria-hidden className="absolute inset-x-0 bottom-0 h-[2px] bg-[#6662ff]" /> : null}
        </button>
        {notesBookId !== undefined ? (
          <button
            type="button"
            onClick={() => setTab('notes')}
            className={`relative flex-1 text-[15px] ${tab === 'notes' ? 'font-semibold text-[#6662ff]' : 'font-medium text-[#4c4c4b]'}`}
          >
            Notes
            {tab === 'notes' ? <span aria-hidden className="absolute inset-x-0 bottom-0 h-[2px] bg-[#6662ff]" /> : null}
          </button>
        ) : null}
      </div>

      {tab === 'notes' ? (
        <div className="p-4 text-[13px] text-[#4c4c4b]">
          {notes.length === 0 ? <p>Your notes for this book will appear here.</p> : (
            <ul className="m-0 list-none space-y-2 p-0">
              {notes.map((n) => (
                <li key={n.id} className="rounded-md border border-[var(--color-border)] p-2">
                  <p className="text-[11px] text-[#9ca3af]">Chapter {n.chapter_index + 1}</p>
                  <p>{n.content}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <>
          {/* Lesson search/filter — ._criClmSdbr_itm_srch in the reference CSS */}
          <div className="border-b border-[#e6e6e6] p-3">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search lessons"
              aria-label="Search lessons"
              className="h-[41px] w-full rounded-[6px] border border-[#caccd6] bg-transparent px-3 text-[15px] text-[var(--color-text-on-light)] outline-none focus:border-[#6662ff]"
            />
          </div>

          {chapters.map((chapter) => {
            const expanded = open[chapter.id] ?? true
            const chapterDone = chapter.lessons.filter((l) => completedIds.has(String(l.id))).length
            const shown = chapter.lessons.filter(visible)
            if (query.trim() && shown.length === 0) return null
            return (
              <div key={chapter.id}>
                <button
                  type="button"
                  onClick={() => setOpen((o) => ({ ...o, [chapter.id]: !expanded }))}
                  aria-expanded={expanded}
                  className="flex min-h-[56px] w-full items-center gap-3 border-b border-[var(--color-border)] bg-[var(--color-light-gray)] p-[16px] text-left text-[var(--color-text-on-light)] cursor-pointer"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4c4c4b" strokeWidth="1.6" aria-hidden>
                    <circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.6 2.5 4 5.6 4 9s-1.4 6.5-4 9c-2.6-2.5-4-5.6-4-9s1.4-6.5 4-9Z" />
                  </svg>
                  <span className="flex-1 truncate text-[14px] font-semibold">{chapter.title}</span>
                  <span
                    aria-hidden
                    className="flex h-[24px] w-[24px] shrink-0 items-center justify-center rounded-full text-[9px] font-semibold text-white"
                    style={{ background: `conic-gradient(#7ed321 ${chapter.lessons.length ? chapterDone / chapter.lessons.length * 360 : 0}deg, var(--color-border) 0deg)` }}
                  >
                    <span className="flex h-[18px] w-[18px] items-center justify-center rounded-full bg-[var(--color-light-gray)] text-[#4c4c4b]">
                      {chapterDone}/{chapter.lessons.length}
                    </span>
                  </span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden
                    className={`transition-transform ${expanded ? '' : '-rotate-90'}`}>
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>

                {expanded ? (
                  <ul className="bg-white py-2">
                    {shown.map((lesson) => {
                      const active = lesson.id === activeLessonId
                      const complete = completedIds.has(String(lesson.id))
                      return (
                        <li key={lesson.id} className="relative">
                          <span aria-hidden className="absolute left-[29px] top-[30px] h-[calc(100%-8px)] w-[2px] bg-[#94959b]" />
                          <Link
                            href={hrefTemplate ? hrefTemplate.replace('{id}', String(lesson.id)) : `${basePath}/${courseId}/watch/${lesson.id}`}
                            onClick={() => setDrawer(false)}
                            aria-current={active ? 'page' : undefined}
                            className={`relative flex min-h-[64px] items-start rounded-[6px] py-[12px] pl-[53px] pr-[7px] text-[13px] leading-snug no-underline transition-colors hover:bg-[var(--color-light-gray)] ${active ? 'bg-[var(--color-border)]' : ''}`}
                          >
                            <span className={`absolute left-[20px] top-[22px] flex h-[20px] w-[20px] items-center justify-center rounded-full ${complete ? 'bg-green-600 text-white' : 'border-2 border-[#c9cdd6] bg-white'}`}>
                              {complete ? (
                                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden><path d="m5 12 5 5L20 7" /></svg>
                              ) : null}
                            </span>
                            <span className="min-w-0">
                              <span className="block text-[14px] leading-[1.4] text-[var(--color-text-on-light)]">{lesson.title}</span>
                              <span className="mt-1 block text-[12px] font-medium text-[#6b7280]">
                                {lesson.lesson_type === 'asgmt' ? 'Assignment' : lesson.lesson_type === 'text' ? 'Text' : lesson.lesson_type}
                              </span>
                            </span>
                          </Link>
                        </li>
                      )
                    })}
                  </ul>
                ) : null}
              </div>
            )
          })}
        </>
      )}
      <p className="sr-only">{done} of {all.length} lessons complete · {percent}% overall</p>
    </nav>
  )

  return (
    <>
      <button
        type="button"
        onClick={() => setDrawer(true)}
        aria-label="Open course content"
        className="fixed left-3 top-[68px] z-30 rounded-md bg-[#6662ff] px-3 py-2 text-xs font-semibold text-white xl:hidden"
      >
        ☰ Course content
      </button>
      <aside className="fixed left-0 top-[56px] z-20 hidden h-[calc(100vh-56px)] w-[400px] overflow-auto border-r border-[#e6e6e6] bg-white xl:block">
        {body}
      </aside>
      {drawer ? (
        <div className="fixed inset-0 z-40 xl:hidden" role="dialog" aria-modal="true" aria-label="Course content">
          <div className="absolute inset-0 bg-black/40" onClick={() => setDrawer(false)} />
          <div className="absolute left-0 top-0 h-full w-[360px] max-w-[88vw] overflow-auto bg-white shadow-xl">
            <button
              type="button"
              onClick={() => setDrawer(false)}
              aria-label="Close course content"
              className="absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-[#f7f8fa] text-lg text-[#4c4c4b]"
            >
              ×
            </button>
            {body}
          </div>
        </div>
      ) : null}
    </>
  )
}
