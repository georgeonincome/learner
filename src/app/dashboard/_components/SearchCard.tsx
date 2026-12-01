'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'

export interface SearchRow {
  id: string
  title: string
  subtitle?: string
  badge?: string
  href?: string
}

/**
 * The small "title + search + rows" card used by Memberships and other
 * dashboard lists. When there is nothing to show it renders the reference
 * empty state ("No data found").
 */
export function SearchCard({
  title,
  placeholder,
  rows,
  empty = 'No data found',
  action,
}: {
  title: string
  placeholder: string
  rows: SearchRow[]
  empty?: string
  action?: { label: string; href: string }
}) {
  const [query, setQuery] = useState('')
  const filtered = useMemo(
    () => rows.filter((r) => r.title.toLowerCase().includes(query.trim().toLowerCase())),
    [rows, query],
  )

  return (
    <div className="px-7 pb-10 pt-7">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <h1 className="text-[22px] font-bold leading-[1.3] text-[#111]">{title}</h1>
        <label className="block w-full max-w-[408px]">
          <span className="sr-only">{placeholder}</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            className="h-[45px] w-full rounded-[8px] border border-[#d9d9e0] bg-[#fafafa] px-4 text-[14px] text-[var(--color-text-on-light)] outline-none placeholder:text-[#9ca3af] focus:border-[#6662ff]"
          />
        </label>
      </div>

      {filtered.length ? (
        <ul className="divide-y divide-[#ececef]">
          {filtered.map((row) => (
            <li key={row.id} className="flex items-center justify-between gap-4 py-4">
              <div>
                {row.href ? (
                  <Link href={row.href} className="text-[14px] font-medium text-[var(--color-text-on-light)] no-underline hover:text-[#6662ff]">
                    {row.title}
                  </Link>
                ) : (
                  <p className="text-[14px] font-medium text-[var(--color-text-on-light)]">{row.title}</p>
                )}
                {row.subtitle ? <p className="mt-1 text-[12px] text-[#6b7280]">{row.subtitle}</p> : null}
              </div>
              {row.badge ? (
                <span className="rounded-full bg-[#f0f0ff] px-3 py-1 text-[12px] capitalize text-[#6662ff]">{row.badge}</span>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-6 text-[14px] text-[var(--color-text-on-light)]">{empty}</p>
      )}

      {action ? (
        <Link href={action.href} className="mt-6 inline-block text-[13px] text-[#6662ff] no-underline hover:underline">
          {action.label}
        </Link>
      ) : null}
    </div>
  )
}
