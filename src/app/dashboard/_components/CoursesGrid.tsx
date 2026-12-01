'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'

export interface MyCourseCard {
  id: number | string
  title: string
  cover: string
  percent: number
  watchHref: string
}

/** Searchable My Courses grid with the reference pagination strip. */
export function CoursesGrid({ cards }: { cards: MyCourseCard[] }) {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)

  const filtered = useMemo(
    () => cards.filter((c) => c.title.toLowerCase().includes(query.trim().toLowerCase())),
    [cards, query],
  )

  return (
    <div className="px-7 pb-10 pt-7">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <h1 className="text-[22px] font-bold leading-[1.3] text-[#111]">My Courses</h1>
        <label className="block w-full max-w-[408px]">
          <span className="sr-only">Search Course</span>
          <input
            type="search"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(1) }}
            placeholder="Search Course"
            className="h-[45px] w-full rounded-[8px] border border-[#d9d9e0] bg-[#fafafa] px-4 text-[14px] text-[var(--color-text-on-light)] outline-none placeholder:text-[#9ca3af] focus:border-[#6662ff]"
          />
        </label>
      </div>

      {filtered.length ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((course) => (
            <article
              key={course.id}
              className="overflow-hidden rounded-[8px] border border-[#e3e3e6] bg-white"
            >
              <div className="h-[139px] w-full overflow-hidden bg-[#f2f2f2]">
                
                <img src={course.cover} alt="" className="h-full w-full object-cover" />
              </div>
              <div className="px-[15px] pb-3 pt-3">
                <span className="inline-block rounded-[3px] bg-[#d6f5bd] px-2.5 py-1 text-[12px] leading-none text-[#234]">Lifetime</span>
                <h2 className="mt-6 min-h-[44px] text-[16px] font-semibold leading-[1.35] text-[#111]">{course.title}</h2>
                <div className="mt-5 h-[7px] w-full overflow-hidden rounded-full bg-[#e6e6e6]">
                  <div className="h-full rounded-full bg-[#6662ff]" style={{ width: `${course.percent}%` }} />
                </div>
              </div>
              <div className="border-t border-[#e8e8eb] px-4 py-4 text-center">
                <Link
                  href={course.watchHref}
                  className="inline-flex h-[38px] min-w-[102px] items-center justify-center rounded-[6px] border border-[var(--color-text-on-light)] px-4 text-[14px] text-[var(--color-text-on-light)] no-underline transition-colors hover:bg-[#f5f5f5]"
                >
                  Watch
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="py-16 text-center text-[14px] text-[#6b7280]">No courses found.</p>
      )}

      <div className="mt-8 flex items-center justify-center gap-1.5">
        <button
          type="button"
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page === 1}
          aria-label="Previous page"
          className="flex h-[34px] w-[34px] items-center justify-center rounded-[5px] border border-[#d9d9e0] bg-white text-[#6b7280] disabled:opacity-60"
        >
          ‹
        </button>
        <button
          type="button"
          onClick={() => setPage(1)}
          aria-current="page"
          className="h-[34px] w-[34px] rounded-[5px] bg-[#6662ff] text-[14px] font-medium text-white"
        >
          1
        </button>
        <button
          type="button"
          onClick={() => setPage((p) => p + 1)}
          disabled
          aria-label="Next page"
          className="flex h-[34px] w-[34px] items-center justify-center rounded-[5px] border border-[#d9d9e0] bg-white text-[#6b7280] disabled:opacity-60"
        >
          ›
        </button>
      </div>
    </div>
  )
}
