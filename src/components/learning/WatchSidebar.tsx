'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { lessonTypeIcon } from './lesson-type-icons'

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
  /** Desktop collapse state lifted to the page (so content + bar can react). */
  collapsed?: boolean
  onClose?: () => void
  onOpen?: () => void
}

function TypeIcon({ type }: { type: string }) {
  // Exact reference SVG per lesson type: text = "T", video = camera,
  // audio = headphones, assignment / download as captured.
  return (
    <span
      aria-hidden
      className="inline-flex"
      dangerouslySetInnerHTML={{ __html: lessonTypeIcon(type) }}
    />
  )
}

function typeLabel(type: string) {
  const t = (type || '').toLowerCase()
  if (t === 'asgmt' || t === 'assignment') return 'Assignment'
  if (t === 'text') return 'Text'
  if (t === 'audio') return 'Audio'
  if (t === 'video') return 'Video'
  if (t === 'download' || t === 'pdf') return 'Download'
  if (t === 'quiz') return 'Quiz'
  return type.charAt(0).toUpperCase() + type.slice(1)
}

/**
 * Reference course-watch sidebar, 1:1 from the captured DOM:
 * antd-style `course_watch_sidebar_tabs`, then `course_watch_chapter_wrapper`
 * headers (active = bg-ezy-primary) and `course_watch_lesson` rows with a
 * completion status icon, type icon + label, and lesson name.
 */
export function WatchSidebar({
  chapters, activeLessonId, completedIds, percent, courseId, basePath, hrefTemplate, notesBookId,
  collapsed = false, onClose, onOpen,
}: Props) {
  const [open, setOpen] = useState<Record<number, boolean>>(() => {
    const initial: Record<number, boolean> = {}
    for (const c of chapters) initial[c.id] = activeLessonId < 0 || c.lessons.some((l) => l.id === activeLessonId)
    return initial
  })
  const scrollerRef = useRef<HTMLDivElement>(null)
  const scrollKey = `cw-scroll-${courseId}`

  // Persist the curriculum scroll position across lesson navigation.
  useEffect(() => {
    const el = scrollerRef.current
    if (!el) return
    const onScroll = () => sessionStorage.setItem(scrollKey, String(el.scrollTop))
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [scrollKey])

  // Restore after layout so the captured scroll offset survives navigation.
  // Applied synchronously (layout effect) and again after paint to beat any
  // post-navigation scroll reset from the router.
  useLayoutEffect(() => {
    const saved = sessionStorage.getItem(scrollKey)
    if (!saved) return
    const y = Number(saved) || 0
    const apply = () => { if (scrollerRef.current) scrollerRef.current.scrollTop = y }
    apply()
    const raf = requestAnimationFrame(apply)
    const t = setTimeout(apply, 120)
    return () => { cancelAnimationFrame(raf); clearTimeout(t) }
  }, [activeLessonId, scrollKey])

  // Keep the chapter containing the active lesson expanded across navigation.
  useEffect(() => {
    setOpen((o) => {
      let changed = false
      const next = { ...o }
      for (const c of chapters) {
        if (c.lessons.some((l) => l.id === activeLessonId) && next[c.id] === false) {
          next[c.id] = true
          changed = true
        }
      }
      return changed ? next : o
    })
  }, [activeLessonId, chapters])

  const isActiveChapter = (chapter: typeof chapters[number]) => chapter.lessons.some((l) => l.id === activeLessonId)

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
    <div className="ant-tabs ant-tabs-top ant-tabs-centered course_watch_sidebar_tabs flex h-full flex-col bg-ezy-gray-100">
      <div
        role="tablist"
        className="ant-tabs-nav sticky top-0 z-20 shrink-0"
        style={{ marginBottom: 0, fontSize: '1rem', background: 'var(--ezyGray100)', color: 'var(--ezyGray700)', padding: '1rem 0' }}
      >
        <div className="ant-tabs-nav-wrap">
          <div className="ant-tabs-nav-list">
            <div className="ant-tabs-tab ant-tabs-tab-active">
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'content'}
                onClick={() => setTab('content')}
                className="ant-tabs-tab-btn"
              >
                Course content
              </button>
            </div>
            <div className="ant-tabs-ink-bar ant-tabs-ink-bar-animated" />
            {notesBookId !== undefined ? (
              <div className={`ant-tabs-tab ${tab === 'notes' ? 'ant-tabs-tab-active' : ''}`}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'notes'}
                  onClick={() => setTab('notes')}
                  className="ant-tabs-tab-btn"
                >
                  Notes
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <div ref={scrollerRef} className="ant-tabs-content-holder grow overflow-y-auto overflow-x-hidden scrollbar-none" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
        <div className="ant-tabs-content ant-tabs-content-top">
          <div className="ant-tabs-tabpane ant-tabs-tabpane-active" role="tabpanel">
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
                <div className="flex flex-col gap-y-[0.25rem]">
                  {chapters.map((chapter) => {
                    const activeChapter = isActiveChapter(chapter)
                    const expanded = activeChapter || (open[chapter.id] ?? true)
                    const chapterDone = chapter.lessons.filter((l) => completedIds.has(String(l.id))).length
                    const shown = chapter.lessons.filter(visible)
                    if (query.trim() && shown.length === 0) return null
                    return (
                      <div key={chapter.id} className="course_watch_chapter_wrapper">
                        <button
                          type="button"
                          onClick={() => { if (!activeChapter) setOpen((o) => ({ ...o, [chapter.id]: !expanded })) }}
                          aria-expanded={expanded}
                          className={`course_watch_chapter flex w-full flex-nowrap items-start gap-x-2.5 p-[1rem] ${
                            expanded ? 'bg-ezy-primary text-white' : 'bg-bg cursor-pointer'
                          }`}
                        >
                          <span className="flex shrink-0 items-center">
                            <span className={`inline-flex ${expanded ? 'text-white' : 'text-ezy-primary'}`}>
                              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                                <circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.6 2.5 4 5.6 4 9s-1.4 6.5-4 9c-2.6-2.5-4-5.6-4-9s1.4-6.5 4-9Z" />
                              </svg>
                            </span>
                          </span>
                          <div className="flex grow items-center gap-x-1.5">
                            <div className="grow">
                              <h3 className={`select-none text-base font-semibold leading-[1.4] tracking-[0.02em] ${expanded ? 'text-white' : 'text-ezy-gray-750'}`}>
                                {chapter.title}
                                <span className={`font-normal ${expanded ? 'text-ezy-gray-300' : 'text-ezy-gray-400'}`}>
                                  {' '}({chapterDone}/{chapter.lessons.length})
                                </span>
                              </h3>
                            </div>
                          </div>
                          <div className="shrink-0 self-start">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden
                              className={`transition-transform ${expanded ? '' : '-rotate-90'}`}>
                              <path d="m6 9 6 6 6-6" />
                            </svg>
                          </div>
                        </button>

                        {expanded ? (
                          <div className="dropdown_menu_collaps overflow-hidden transition-all duration-300 ease-in-out">
                            <div className="course_watch_lessons_wrapper bg-bg">
                              <ul className="course_watch_lessons">
                                {shown.map((lesson) => {
                                  const active = lesson.id === activeLessonId
                                  const complete = completedIds.has(String(lesson.id))
                                  return (
                                    <li key={lesson.id} className="course_watch_lesson relative">
                                      <Link
                                        href={hrefTemplate ? hrefTemplate.replace('{id}', String(lesson.id)) : `${basePath}/${courseId}/watch/${lesson.id}`}
                                        scroll={false}
                                        onClick={() => setDrawer(false)}
                                        aria-current={active ? 'page' : undefined}
                                        className={`course_watch_lesson_inner flex cursor-pointer pr-[1rem] hover:bg-ezy-primary-25 no-underline ${
                                          active ? 'course_watch_lesson_active bg-ezy-primary-25' : ''
                                        } ${complete ? 'course_watch_lesson_completed' : ''}`}
                                      >
                                        <div className="course_watch_lesson_status shrink-0 py-[1rem] pl-6 pr-[0.5rem]">
                                          <span className={complete || active ? 'text-ezy-primary' : 'text-ezy-gray-300'}>
                                            {complete ? (
                                              <svg width="24" height="24" viewBox="0 0 28 28" fill="none" aria-hidden>
                                                <circle cx="14" cy="14" r="13" fill="currentColor" />
                                                <path d="M20 9.5 11.7 17.8 7.9 14" stroke="white" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                                              </svg>
                                            ) : (
                                              <svg width="24" height="24" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                                                <circle cx="14" cy="14" r="12" />
                                                {active ? <circle cx="14" cy="14" r="5" fill="currentColor" stroke="none" /> : null}
                                              </svg>
                                            )}
                                          </span>
                                        </div>
                                        <div className="course_watch_lesson_content flex grow flex-col border-b border-ezy-gray-100 py-[1rem] pl-[0.5rem]">
                                          <p aria-label="Lesson name" className="course_watch_lesson_name mb-[0.5rem] select-none text-base leading-[1.4]">
                                            {lesson.title}
                                          </p>
                                          <div className="flex flex-wrap items-center justify-between gap-1">
                                            <div aria-label="Lesson type" className="course_watch_lesson_type flex items-center gap-x-1.5">
                                              <span aria-label="Lesson type icon" className="course_watch_lesson_type_icon inline-flex">
                                                <TypeIcon type={lesson.lesson_type} />
                                              </span>
                                              <span aria-label="Lesson type label" className="course_watch_lesson_type_label text-xs leading-tight text-ezy-gray-400">
                                                {typeLabel(lesson.lesson_type)}
                                              </span>
                                            </div>
                                          </div>
                                        </div>
                                      </Link>
                                    </li>
                                  )
                                })}
                              </ul>
                            </div>
                          </div>
                        ) : null}
                      </div>
                    )
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      <p className="sr-only">{done} of {all.length} lessons complete · {percent}% overall</p>
    </div>
  )

  const closeSidebar = () => {
    // Desktop uses `collapsed`, mobile uses the `drawer` overlay (xl breakpoint).
    if (typeof window !== 'undefined' && window.matchMedia('(min-width: 1280px)').matches) {
      if (collapsed) { if (onOpen) onOpen() } else if (onClose) onClose()
    } else {
      setDrawer((d) => !d)
    }
  }
  // Reference sidebar trigger: sits at the sidebar's right edge when open and
  // slides to the page's left edge (left-0) when the sidebar is collapsed, so it
  // is always reachable. Label tracks open/closed per breakpoint.
  const triggerLeft = collapsed ? 'left-0' : 'left-[380px]'
  const trigger = (
    <button
      type="button"
      onClick={closeSidebar}
      aria-label="Sidebar trigger"
      className={`fixed ${triggerLeft} top-[calc(var(--course-watch-topbar-height)+0.125rem)] z-[103] w-max rounded-br-full rounded-tr-full bg-ezy-primary px-2.5 py-1.5 text-sm leading-none text-white transition-all duration-300 ease-in-out max-xl:left-0`}
    >
      <span aria-label="Sidebar trigger for mobile" className="block xl:hidden">
        {drawer ? 'Close' : 'Open'}
      </span>
      <span aria-label="Sidebar trigger for desktop" className="hidden xl:block">
        {collapsed ? 'Open' : 'Close'}
      </span>
    </button>
  )

  return (
    <>
      {drawer ? (
        <div className="fixed inset-0 z-[100] bg-black/40 xl:hidden" onClick={() => setDrawer(false)} />
      ) : null}
      {trigger}
      <aside
        aria-label="Course watch sidebar"
        className={`z-[101] flex flex-col overflow-hidden border-r border-ezy-gray-100 bg-bg transition-all duration-300 ease-in-out fixed left-0 top-[var(--course-watch-topbar-height)] h-[calc(100dvh-var(--course-watch-topbar-height))] w-[calc(100%-4rem)] xl:sticky xl:left-0 xl:top-[var(--course-watch-topbar-height)] xl:h-[calc(100dvh-var(--course-watch-topbar-height))] ${
          collapsed ? 'w-0 min-w-0 overflow-hidden border-0 xl:w-0 xl:min-w-0' : 'xl:w-[380px]'
        } ${drawer && !collapsed ? 'translate-x-0' : !collapsed ? '-translate-x-full xl:translate-x-0' : ''}`}
      >
        {body}
      </aside>
    </>
  )
}