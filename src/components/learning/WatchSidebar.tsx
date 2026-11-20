'use client'

import { useState } from 'react'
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
  /** base path used to build lesson links */
  basePath: string
}

const TYPE_GLYPH: Record<string, string> = {
  video: '▶', text: 'Aa', audio: '♪', pdf: 'PDF', download: '⬇', asgmt: '✎', quiz: '?',
}

/**
 * Reference course-watch sidebar (READER_ENGINE_SPECIFICATION §3–§5):
 * chapter accordion, lesson timeline, 1.5rem progress ring, 20px completion check,
 * off-canvas drawer below lg.
 */
export function WatchSidebar({ chapters, activeLessonId, completedIds, percent, courseId, basePath }: Props) {
  const [open, setOpen] = useState<Record<number, boolean>>(() => {
    const initial: Record<number, boolean> = {}
    for (const c of chapters) initial[c.id] = c.lessons.some((l) => l.id === activeLessonId)
    return initial
  })
  const [drawer, setDrawer] = useState(false)
  const [query, setQuery] = useState('')

  const filtered = chapters
    .map((c) => ({ ...c, lessons: c.lessons.filter((l) => l.title.toLowerCase().includes(query.toLowerCase())) }))
    .filter((c) => c.lessons.length > 0)

  const body = (
    <nav aria-label="Course curriculum" className="bg-white">
      <div className="p-3 border-b border-[#d1d7dc]">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search lessons"
          aria-label="Search lessons"
          className="w-full rounded-md border border-[#caccd6] px-3 py-2 text-base text-black/85 outline-none focus:border-[#6662ff]"
        />
      </div>
      <div className="max-h-[calc(100vh-180px)] overflow-auto">
        {filtered.map((chapter, ci) => {
          const isOpen = open[chapter.id] ?? true
          const done = chapter.lessons.filter((l) => completedIds.has(String(l.id))).length
          return (
            <div key={chapter.id} className="border-b border-[#d1d7dc]">
              <button
                type="button"
                onClick={() => setOpen((o) => ({ ...o, [chapter.id]: !isOpen }))}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between bg-[#f7f9fa] px-4 py-4 text-left cursor-pointer"
              >
                <span className="text-[15px] font-medium text-[#4c4c4b]">{ci + 1}. {chapter.title}</span>
                <span className="text-xs text-[#4c4c4b]">{done}/{chapter.lessons.length} {isOpen ? '▾' : '▸'}</span>
              </button>
              {isOpen ? (
                <ul className="bg-white py-1">
                  {chapter.lessons.map((lesson) => {
                    const active = lesson.id === activeLessonId
                    const done = completedIds.has(String(lesson.id))
                    return (
                      <li key={lesson.id} className="relative">
                        <span aria-hidden className="absolute left-[29px] top-[30px] h-[72%] w-[2px] bg-[#94959b]" />
                        <Link
                          href={`${basePath}/${courseId}/watch/${lesson.id}`}
                          onClick={() => setDrawer(false)}
                          aria-current={active ? 'page' : undefined}
                          className={`relative block rounded-md px-3 py-3 pl-[53px] mb-[3px] text-[13px] leading-snug transition-colors ${
                            active ? 'bg-[#d1d7dc] font-semibold text-black' : 'text-[#4c4c4b] hover:bg-black/5'
                          }`}
                        >
                          <span
                            aria-hidden
                            className={`absolute left-0 top-1/2 -translate-y-1/2 flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-semibold ${
                              done ? 'bg-[#7ed321] text-white' : 'bg-[#f7f9fa] text-[#4c4c4b] border border-[#d1d7dc]'
                            }`}
                          >
                            {done ? '✓' : (TYPE_GLYPH[lesson.lesson_type] ?? '•')}
                          </span>
                          <span className="block text-[15px] font-medium text-[#4c4c4b]">{lesson.title}</span>
                          <span className="mt-0.5 flex items-center gap-2 text-xs font-semibold text-[#4c4c4b]">
                            <span>{lesson.lesson_type}</span>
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
      </div>
      <div className="border-t border-[#d1d7dc] p-3">
        <div className="flex items-center gap-2">
          <span className="relative block h-6 w-6 rounded-full bg-[#242222]">
            <span
              aria-hidden
              className="absolute inset-0 rounded-full bg-[#7ed321]"
              style={{ clipPath: `inset(0 ${100 - percent}% 0 0)` }}
            />
            <span className="absolute left-[2px] top-[2px] h-5 w-5 rounded-full bg-white" />
          </span>
          <span className="text-xs font-semibold text-[#4c4c4b]">{percent}% complete</span>
        </div>
      </div>
    </nav>
  )

  return (
    <>
      <button
        type="button"
        onClick={() => setDrawer(true)}
        aria-label="Open curriculum"
        className="fixed left-3 top-[68px] z-30 rounded-md bg-[#00192a] px-3 py-2 text-xs font-semibold text-white lg:hidden"
      >
        ☰ Curriculum
      </button>
      <aside className="fixed left-0 top-[56px] z-20 hidden h-[calc(100vh-56px)] w-[400px] overflow-auto border-r border-[#d1d7dc] lg:block">
        {body}
      </aside>
      {drawer ? (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Course curriculum">
          <div className="absolute inset-0 bg-black/40" onClick={() => setDrawer(false)} />
          <div className="absolute left-0 top-0 h-full w-[320px] max-w-[85vw] overflow-auto bg-white shadow-xl">
            <button
              type="button"
              onClick={() => setDrawer(false)}
              aria-label="Close curriculum"
              className="absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-[#f7f9fa] text-lg text-[#4c4c4b]"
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
