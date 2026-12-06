'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import type { MarketplaceCourse } from '@/lib/content'
import { CONTAINER } from '@/lib/layout'
import { SmartImage } from '@/components/site/SmartImage'

const PAGE_SIZE = 12
type PriceFilter = 'all' | 'free' | 'paid' | 'pwyp'

function modeOf(c: MarketplaceCourse): 'free' | 'paid' | 'pwyp' {
  if (c.priceType === 'PWYW') return 'pwyp'
  if (c.price <= 0 || c.priceType === 'FREE') return 'free'
  return 'paid'
}

const badge: Record<'free' | 'paid' | 'pwyp', string> = {
  free: 'bg-[#e6f7ee] text-[#12805c]',
  paid: 'bg-[#efefff] text-[#6662ff]',
  pwyp: 'bg-[#fff0f8] text-[#ff007a]',
}
const badgeText: Record<'free' | 'paid' | 'pwyp', string> = {
  free: 'Free', paid: 'Paid', pwyp: 'Pay what you want',
}

function PlayIcon() {
  return <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
}
function LayersIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5" aria-hidden="true"><path d="m12 2 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5" /></svg>
}

/**
 * Modern course catalog: server-resolved catalogue data, all filtering and
 * sorting client-side, with a clean responsive card grid and PWYW-aware pricing.
 */
export function CourseCatalog({ courses, ownedIds: initialOwnedIds = [] }: { courses: MarketplaceCourse[]; ownedIds?: number[] }) {
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('newest')
  const [price, setPrice] = useState<PriceFilter>('all')
  const [cats, setCats] = useState<Set<string>>(new Set())
  const [level, setLevel] = useState('all')
  const [page, setPage] = useState(1)
  const [cartId, setCartId] = useState<number | null>(null)
  const [ownedIds, setOwnedIds] = useState<Set<number>>(() => new Set(initialOwnedIds))

  const categoryCounts = useMemo(() => {
    const m = new Map<string, number>()
    for (const c of courses) m.set(c.category, (m.get(c.category) ?? 0) + 1)
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]))
  }, [courses])
  const levels = useMemo(() => [...new Set(courses.map((c) => c.level).filter(Boolean))].sort(), [courses])
  const counts = useMemo(() => ({
    all: courses.length,
    free: courses.filter((c) => modeOf(c) === 'free').length,
    paid: courses.filter((c) => modeOf(c) === 'paid').length,
    pwyp: courses.filter((c) => modeOf(c) === 'pwyp').length,
  }), [courses])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = courses.filter((c) => {
      if (price !== 'all' && modeOf(c) !== price) return false
      if (cats.size && !cats.has(c.category)) return false
      if (level !== 'all' && c.level !== level) return false
      if (q && !(c.title.toLowerCase().includes(q) || c.shortDescription.toLowerCase().includes(q) || c.category.toLowerCase().includes(q))) return false
      return true
    })
    return [...list].sort((a, b) => {
      if (sort === 'price-low') return a.price - b.price
      if (sort === 'price-high') return b.price - a.price
      if (sort === 'title') return a.title.localeCompare(b.title)
      return b.id - a.id
    })
  }, [courses, search, sort, price, cats, level])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const current = Math.min(page, totalPages)
  const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)
  const hasFilters = search || price !== 'all' || cats.size > 0 || level !== 'all' || sort !== 'newest'

  function toggleCat(value: string) {
    const next = new Set(cats)
    next.has(value) ? next.delete(value) : next.add(value)
    setCats(next); setPage(1)
  }
  function clear() {
    setSearch(''); setSort('newest'); setPrice('all'); setCats(new Set()); setLevel('all'); setPage(1)
  }
  async function addToCart(c: MarketplaceCourse) {
    if (cartId !== null) return
    setCartId(c.id)
    try {
      const res = await fetch('/api/cart', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productType: 'course', productId: c.id, quantity: 1 }),
      })
      if (res.status === 409) {
        setOwnedIds((prev) => new Set(prev).add(c.id))
        return
      }
      if (!res.ok) throw new Error('Could not add to cart')
      window.dispatchEvent(new CustomEvent('savvypro:cart-updated'))
    } catch { /* non-fatal */ } finally { setCartId(null) }
  }

  const filters: { key: PriceFilter; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'free', label: 'Free' },
    { key: 'paid', label: 'Paid' },
    { key: 'pwyp', label: 'Pay what you want' },
  ]

  return (
    <div className="bg-white">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[#1d2540] bg-[#090e21] py-14 md:py-20">
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#00a3ff]/10 blur-3xl" />
        <div className={`${CONTAINER} relative`}>
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#00a3ff]">Course Catalog</p>
          <h1 className="font-hero text-[34px] font-bold text-[#f8f7f7] md:text-[48px]">Courses</h1>
          <p className="mt-4 max-w-2xl text-[16px] leading-8 text-[#d1d5db] md:text-[18px]">
            Practical, self-paced courses you can start free. Filter by topic, price and level to find the right next step.
          </p>
          <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4 border-t border-white/15 pt-7">
            {[
              { v: counts.all, l: 'Courses' },
              { v: counts.free, l: 'Free to start' },
              { v: counts.pwyp, l: 'Pay what you want' },
              { v: categoryCounts.length, l: 'Topics' },
            ].map((s) => (
              <div key={s.l}>
                <dt className="font-hero text-2xl font-bold text-white">{s.v}</dt>
                <dd className="mt-1 text-[12px] text-[#9aa5b5]">{s.l}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Catalog */}
      <section className="bg-[#f6f7f9] py-10 md:py-14">
        <div className={CONTAINER}>
          {/* Toolbar */}
          <div className="mb-5 flex flex-wrap items-center gap-3 rounded-[12px] border border-[var(--color-border)] bg-white p-4 shadow-[0_2px_12px_rgba(16,27,47,0.04)]">
            <div className="relative min-w-[220px] flex-1">
              <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9ca3af]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
              <input
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1) }}
                placeholder="Search courses…"
                className="h-11 w-full rounded-[8px] border border-[var(--color-border)] bg-white pl-10 pr-4 text-[14px] outline-none focus:border-[#6662ff]"
              />
            </div>
            <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1) }} className="h-11 rounded-[8px] border border-[var(--color-border)] bg-white px-3 text-[14px] text-[var(--color-text-on-light)] outline-none focus:border-[#6662ff]">
              <option value="newest">Newest</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
              <option value="title">Title A–Z</option>
            </select>
            <select value={level} onChange={(e) => { setLevel(e.target.value); setPage(1) }} className="h-11 rounded-[8px] border border-[var(--color-border)] bg-white px-3 text-[14px] text-[var(--color-text-on-light)] outline-none focus:border-[#6662ff]">
              <option value="all">All levels</option>
              {levels.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
            {hasFilters ? <button type="button" onClick={clear} className="h-11 rounded-[8px] border border-[var(--color-border)] px-4 text-[13px] font-medium text-[#5b6475] hover:border-[#6662ff]">Clear filters</button> : null}
          </div>

          {/* Filter chips */}
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {filters.map((f) => (
              <button key={f.key} type="button" onClick={() => { setPrice(f.key); setPage(1) }}
                className={`rounded-full border px-4 py-1.5 text-[13px] font-medium transition-colors ${price === f.key ? 'border-[#6662ff] bg-[#6662ff] text-white' : 'border-[var(--color-border)] bg-white text-[#5b6475] hover:border-[#6662ff]'}`}>
                {f.label} <span className="opacity-70">({counts[f.key]})</span>
              </button>
            ))}
            <span className="mx-1 hidden h-5 w-px bg-[var(--color-border)] sm:block" />
            {categoryCounts.map(([name, n]) => (
              <button key={name} type="button" onClick={() => toggleCat(name)}
                className={`rounded-full border px-4 py-1.5 text-[13px] font-medium transition-colors ${cats.has(name) ? 'border-[#00a3ff] bg-[#e6f1fb] text-[#0077b6]' : 'border-[var(--color-border)] bg-white text-[#5b6475] hover:border-[#00a3ff]'}`}>
                {name} <span className="opacity-70">({n})</span>
              </button>
            ))}
          </div>

          <p className="mb-5 text-[13px] text-[#8b8b93]">{filtered.length} {filtered.length === 1 ? 'course' : 'courses'} found</p>

          {visible.length === 0 ? (
            <div className="rounded-[12px] border border-dashed border-[var(--color-border)] bg-white py-20 text-center">
              <p className="text-[16px] font-semibold text-[var(--color-text-on-light)]">No courses match your filters.</p>
              <p className="mt-2 text-[14px] text-[#5b6475]">Try a different search or clear your filters.</p>
              <button type="button" onClick={clear} className="mt-6 rounded-full bg-[#6662ff] px-6 py-2.5 text-[13px] font-semibold text-white">Clear filters</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {visible.map((c) => {
                const m = modeOf(c)
                return (
                  <article key={c.id} className="group flex h-full flex-col overflow-hidden rounded-[12px] border border-[var(--color-border)] bg-white shadow-[0_2px_12px_rgba(16,27,47,0.04)] transition-all hover:-translate-y-0.5 hover:border-[#6662ff] hover:shadow-[0_12px_30px_rgba(16,27,47,0.1)]">
                    <Link href={`/course-detail/${c.slug}/${c.id}`} className="block no-underline">
                      <div className="relative bg-[#f6f7f9] p-3">
                        <SmartImage src={c.image || ''} alt={c.title} className="h-44 w-full rounded-[8px] object-cover" fallbackClassName="h-44" label={c.category} />
                        <span className="absolute left-5 top-5 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#0077b6] shadow-sm">{c.category}</span>
                        <span className={`absolute right-5 top-5 rounded-full px-2.5 py-1 text-[10px] font-bold shadow-sm ${badge[m]}`}>{badgeText[m]}</span>
                      </div>
                      <div className="flex flex-1 flex-col px-5 pb-4 pt-4">
                        <h2 className="font-heading text-[16px] font-bold leading-snug text-[var(--color-text-on-light)] group-hover:text-[#6662ff]">{c.title}</h2>
                        {c.shortDescription ? <p className="mt-2 line-clamp-2 text-[13px] leading-6 text-[#5b6475]">{c.shortDescription}</p> : <div className="mt-2 h-12" />}
                        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[#8b8b93]">
                          <span className="inline-flex items-center gap-1"><PlayIcon /> {c.lessons} lessons</span>
                          <span className="inline-flex items-center gap-1"><LayersIcon /> {c.chapters} chapters</span>
                          <span>{c.level}</span>
                        </div>
                        <div className="mt-4 flex items-end justify-between gap-2">
                          <div>
                            <p className="font-hero text-[18px] font-bold text-[#6662ff]">
                              {m === 'free' ? 'Free' : m === 'pwyp' ? 'Choose your price' : `${c.currency} ${c.price.toFixed(2)}`}
                            </p>
                            {m === 'paid' && c.strikeThrough ? <p className="text-[12px] text-[#9ca3af] line-through">{c.currency} {c.strikeThrough.toFixed(2)}</p> : null}
                          </div>
                          <span className="text-[12px] font-semibold text-[#6662ff]">View →</span>
                        </div>
                      </div>
                    </Link>
                    <div className="border-t border-[var(--color-border)] px-5 py-3">
                      {ownedIds.has(c.id) ? (
                        <Link href="/dashboard/courses" className="flex w-full items-center justify-center rounded-[6px] bg-[#eaf8f0] py-2 text-[12px] font-semibold text-[#12805c] no-underline">In your library · Dashboard →</Link>
                      ) : (
                      <button type="button" onClick={() => addToCart(c)} disabled={cartId !== null}
                        className="w-full rounded-[6px] border border-[#d9d7f7] py-2 text-[12px] font-semibold text-[#6662ff] transition-colors hover:bg-[#efefff] disabled:opacity-60">
                        {cartId === c.id ? 'Added ✓' : 'Add to cart'}
                      </button>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          )}

          {totalPages > 1 ? (
            <nav aria-label="Pagination" className="mt-10 flex flex-wrap items-center justify-center gap-2">
              <button type="button" disabled={current === 1} onClick={() => setPage(current - 1)} className="rounded-[8px] border border-[var(--color-border)] bg-white px-4 py-2 text-[13px] text-[var(--color-text-on-light)] disabled:opacity-40">← Previous</button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button key={p} type="button" onClick={() => setPage(p)}
                  className={`h-9 w-9 rounded-[8px] border text-[13px] font-medium ${p === current ? 'border-[#6662ff] bg-[#6662ff] text-white' : 'border-[var(--color-border)] bg-white text-[#5b6475] hover:border-[#6662ff]'}`}>{p}</button>
              ))}
              <button type="button" disabled={current === totalPages} onClick={() => setPage(current + 1)} className="rounded-[8px] border border-[var(--color-border)] bg-white px-4 py-2 text-[13px] text-[var(--color-text-on-light)] disabled:opacity-40">Next →</button>
            </nav>
          ) : null}
        </div>
      </section>

      <section className="bg-[#101b2f] py-12 text-center">
        <div className={CONTAINER}>
          <h2 className="font-hero text-[24px] font-bold text-white md:text-[30px]">Not sure where to start?</h2>
          <p className="mx-auto mt-3 max-w-xl text-[15px] leading-7 text-[#d1d5db]">Tell us where you are and we’ll help you find the right path.</p>
          <Link href="/" className="mt-6 inline-flex rounded-full bg-[#ff007a] px-8 py-3 text-[14px] font-semibold text-white no-underline hover:bg-[#d90069]">Find My Path</Link>
        </div>
      </section>
    </div>
  )
}
