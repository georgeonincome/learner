'use client'

import { SmartImage } from '@/components/site/SmartImage'
import { useMemo, useState } from 'react'
import Link from 'next/link'
import type { MarketplaceCourse } from '@/lib/content'

const PAGE_SIZE = 12

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8 5v14l11-7z" />
    </svg>
  )
}
function BookIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z" />
    </svg>
  )
}
function StarIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2l2.9 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14l-5-4.87 7.1-1.01z" />
    </svg>
  )
}

/**
 * Reference EzyCourse marketplace (the /courses catalogue): filter sidebar
 * (category / price / level), search + sort toolbar, category pills, a grid of
 * course cards and pagination. One click on a card opens the course detail.
 */
export function Marketplace({ courses, title = 'Courses' }: { courses: MarketplaceCourse[]; title?: string }) {
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('newest')
  const [price, setPrice] = useState<'all' | 'paid' | 'free'>('all')
  const [cats, setCats] = useState<Set<string>>(new Set())
  const [levels, setLevels] = useState<Set<string>>(new Set())
  const [page, setPage] = useState(1)

  const categoryCounts = useMemo(() => {
    const m = new Map<string, number>()
    for (const c of courses) m.set(c.category, (m.get(c.category) ?? 0) + 1)
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]))
  }, [courses])

  const levelCounts = useMemo(() => {
    const m = new Map<string, number>()
    for (const c of courses) m.set(c.level, (m.get(c.level) ?? 0) + 1)
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]))
  }, [courses])

  const paidCount = courses.filter((c) => c.price > 0).length
  const freeCount = courses.length - paidCount

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    let list = courses.filter((c) => {
      if (price === 'paid' && c.price <= 0) return false
      if (price === 'free' && c.price > 0) return false
      if (cats.size && !cats.has(c.category)) return false
      if (levels.size && !levels.has(c.level)) return false
      if (q && !(c.title.toLowerCase().includes(q) || c.shortDescription.toLowerCase().includes(q) || c.category.toLowerCase().includes(q))) return false
      return true
    })
    list = [...list].sort((a, b) => {
      if (sort === 'price-low') return a.price - b.price
      if (sort === 'price-high') return b.price - a.price
      if (sort === 'title') return a.title.localeCompare(b.title)
      return b.id - a.id
    })
    return list
  }, [courses, search, sort, price, cats, levels])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const current = Math.min(page, totalPages)
  const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)

  const toggle = (set: Set<string>, value: string, apply: (s: Set<string>) => void) => {
    const next = new Set(set)
    next.has(value) ? next.delete(value) : next.add(value)
    apply(next)
    setPage(1)
  }

  return (
    <div className="marketplace-ref">
      <div className="container">
        <div className="mp_layout">
          {/* Sidebar */}
          <aside className="marketplace_filter_sidebar">
            <h4 className="filter_title">Filter</h4>

            <details className="filter_group" open>
              <summary className="filter_group_head">Category</summary>
              {categoryCounts.map(([name, n]) => (
                <label key={name} className="filter_checkbox">
                  <input type="checkbox" checked={cats.has(name)} onChange={() => toggle(cats, name, setCats)} />
                  <span>{name}</span>
                  <span className="filter_count">({n})</span>
                </label>
              ))}
            </details>

            <details className="filter_group" open>
              <summary className="filter_group_head">Price</summary>
              <label className="filter_checkbox">
                <input type="radio" name="price" checked={price === 'paid'} onChange={() => { setPrice('paid'); setPage(1) }} />
                <span>Paid</span><span className="filter_count">({paidCount})</span>
              </label>
              <label className="filter_checkbox">
                <input type="radio" name="price" checked={price === 'free'} onChange={() => { setPrice('free'); setPage(1) }} />
                <span>Free</span><span className="filter_count">({freeCount})</span>
              </label>
              <label className="filter_checkbox">
                <input type="radio" name="price" checked={price === 'all'} onChange={() => { setPrice('all'); setPage(1) }} />
                <span>All</span>
              </label>
            </details>

            <details className="filter_group" open>
              <summary className="filter_group_head">Level</summary>
              {levelCounts.map(([name, n]) => (
                <label key={name} className="filter_checkbox">
                  <input type="checkbox" checked={levels.has(name)} onChange={() => toggle(levels, name, setLevels)} />
                  <span>{name}</span>
                  <span className="filter_count">({n})</span>
                </label>
              ))}
            </details>
          </aside>

          {/* Main */}
          <div className="marketplace_content">
            <div className="marketplace_top">
              <h1>{title}</h1>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                <input
                  className="mp_search"
                  placeholder="Search products…"
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setPage(1) }}
                />
                <select className="mp_sort" value={sort} onChange={(e) => { setSort(e.target.value); setPage(1) }}>
                  <option value="newest">Newest</option>
                  <option value="price-low">Price: low to high</option>
                  <option value="price-high">Price: high to low</option>
                  <option value="title">Title A–Z</option>
                </select>
              </div>
            </div>

            {/* Category pills (also serve as mobile filters) */}
            <div className="mp_pills">
              <button
                type="button"
                className={`mp_pill ${cats.size === 0 ? '_active' : ''}`}
                onClick={() => { setCats(new Set()); setPage(1) }}
              >
                All
              </button>
              {categoryCounts.map(([name, n]) => (
                <button
                  key={name}
                  type="button"
                  className={`mp_pill ${cats.has(name) ? '_active' : ''}`}
                  onClick={() => toggle(cats, name, setCats)}
                >
                  {name} ({n})
                </button>
              ))}
            </div>

            <p className="mp_count">
              {filtered.length} {filtered.length === 1 ? 'product' : 'products'}
            </p>

            {visible.length === 0 ? (
              <div className="mp_empty">No products match your filters.</div>
            ) : (
              <div className="mp_grid">
                {visible.map((c) => {
                  const isFree = c.price <= 0 || c.priceType === 'FREE'
                  return (
                    <div className="marketplace_crd" key={c.id}>
                      <Link href={`/course-detail/${c.slug}/${c.id}`} className="marketplace_crd_inr">
                        <div className="marketplace_crd_top">
                          <span className="marketplace_crd_tag">{c.category}</span>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          {c.image
                            ? <SmartImage src={c.image} alt={c.title} className="marketplace_crd_img" fallbackClassName="h-full w-full" />
                            : <div className="marketplace_crd_img" style={{ background: '#f3f4f6' }} />}
                        </div>
                        <div className="marketplace_crd_dtls">
                          <div>
                            <div className="marketplace_crd_titl">{c.title}</div>
                            {c.shortDescription ? <p className="marketplace_crd_txt">{c.shortDescription}</p> : null}
                            <ul className="marketplace_crd_dtls_ul1">
                              <li><PlayIcon /> {c.lessons} lessons</li>
                              <li><BookIcon /> {c.chapters} {c.chapters === 1 ? 'chapter' : 'chapters'}</li>
                            </ul>
                          </div>
                          <div>
                            <div className="marketplace_crd_price">
                              {isFree
                                ? <span className="free">Free</span>
                                : <>{c.currency} {c.price.toFixed(2)}</>}
                              {!isFree && c.strikeThrough ? <del>{c.currency} {c.strikeThrough.toFixed(2)}</del> : null}
                            </div>
                            <div className="marketplace_crd_dtls_btm">
                              <ul className="marketplace_crd_dtls_btm_ul">
                                <li>{c.level}</li>
                              </ul>
                              <span className="marketplace_crd_dtls_star">
                                <StarIcon />
                              </span>
                            </div>
                          </div>
                        </div>
                      </Link>
                    </div>
                  )
                })}
              </div>
            )}

            {totalPages > 1 ? (
              <div className="mp_pgntn">
                <button type="button" aria-label="Previous page" disabled={current === 1} onClick={() => setPage(current - 1)}>‹</button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={p === current ? '_active' : ''}
                    onClick={() => setPage(p)}
                  >
                    {p}
                  </button>
                ))}
                <button type="button" aria-label="Next page" disabled={current === totalPages} onClick={() => setPage(current + 1)}>›</button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}