import { SmartImage } from '@/components/site/SmartImage'
import Link from 'next/link'
import { listCourses, listBooksPaged } from '@/lib/content'
import { query } from '@/lib/turso'
import { CONTAINER } from '@/lib/layout'
import coursesContent from '@/content/courses.json'
import booksContent from '@/content/books.json'

/** Legacy reference artwork used only when an admin has not uploaded a cover. */
const FALLBACK: Record<'course' | 'book', Record<string, string>> = {
  course: Object.fromEntries(
    ((coursesContent as { courses: { slug: string; thumbnail?: string }[] }).courses ?? [])
      .filter((c) => c.thumbnail).map((c) => [c.slug, c.thumbnail as string]),
  ),
  book: Object.fromEntries(
    ((booksContent as { books: { slug: string; cover_image?: string }[] }).books ?? [])
      .filter((b) => /^https?:\/\//i.test(b.cover_image || '')).map((b) => [b.slug, b.cover_image as string]),
  ),
}

/**
 * DB-backed catalogue section used by the native /courses and /books pages and
 * by migrated marketing pages that originally contained a captured product
 * list. Only published, non-deleted rows are ever returned by the read layer.
 */
export async function CatalogGrid({
  kind, search = '', page = 1, heading, pageSize = 12,
}: {
  kind: 'course' | 'book'
  search?: string
  page?: number
  heading?: string
  pageSize?: number
}) {
  const result = kind === 'course'
    ? await listCourses({ search, page, pageSize }).catch(() => ({ courses: [], total: 0, page: 1, pages: 1 }))
    : await listBooksPaged({ search, page, pageSize }).catch(() => ({ books: [], total: 0, page: 1, pages: 1 }))

  type CatalogRow = { id: number; slug: string; title: string; category?: string | null; format?: string | null; description?: string | null; short_description?: string | null; cover_media_id?: string | null; file_media_id?: string | null }
  const rows: CatalogRow[] = 'courses' in result ? result.courses : result.books
  const items = rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    title: r.title,
    category: r.category || (kind === 'book' ? r.format : 'Course'),
    // A few seeded records contain captured stylesheet fragments rather than
    // prose. Never display those as product copy.
    description: (() => {
      const text = String(r.description || r.short_description || '')
      return /#\w+\s*\{|@media|pointer-events:/.test(text) ? '' : text
    })(),
    // `file_media_id` is the manuscript, never a cover image.
    cover: r.cover_media_id || null,
    artwork: FALLBACK[kind][r.slug] || null,
    // Captured book cards open the product detail page, which shows the
    // description, price and a Read/Claim action. Linking straight to /read
    // dropped visitors into chapter 0 with no product context.
    href: `/course-detail/${r.slug}/${r.id}`,
  }))

  let coverUrls: Record<string, string> = {}
  const ids = items.map((i) => i.cover).filter(Boolean) as string[]
  if (ids.length) {
    const placeholders = ids.map(() => '?').join(',')
    const media = await query<{ id: string; url: string }>(
      `SELECT id, url FROM media WHERE id IN (${placeholders})`, ids,
    ).catch(() => [])
    coverUrls = Object.fromEntries(media.map((m) => [m.id, m.url]))
  }

  const prices = await query<{ entity_type: string; entity_id: number; price: number; currency: string; strike_through: number | null }>(
    `SELECT entity_type, entity_id, price, currency, strike_through FROM prices WHERE entity_type = ? AND is_default = 1`, [kind],
  ).catch(() => [])
  const priceMap = new Map(prices.map((p) => [p.entity_id, p]))

  const basePath = kind === 'course' ? '/courses' : '/books'
  const queryString = search ? `&q=${encodeURIComponent(search)}` : ''
  const pages = result.pages ?? 1
  const current = result.page ?? 1

  return (
    <section className="bg-[#f4f4f4] py-10 md:py-[50px]" aria-label={heading ?? `${kind} catalogue`}>
      <div className={CONTAINER}>
        {heading ? <h2 className="mb-6 text-[28px] font-bold text-[var(--color-text-on-light)]">{heading}</h2> : null}

        <form action={basePath} method="get" role="search" className="mb-8 flex flex-wrap gap-2">
          <label htmlFor={`catalog-${kind}-search`} className="sr-only">Search {kind}s</label>
          <input
            id={`catalog-${kind}-search`}
            name="q"
            type="search"
            defaultValue={search}
            placeholder={`Search ${kind}s…`}
            className="min-w-[220px] flex-1 rounded-[8px] border border-[var(--color-border)] bg-white px-4 py-3 text-sm text-[var(--color-text-on-light)]"
          />
          <button type="submit" className="rounded-[8px] bg-[#00a3ff] px-6 py-3 text-sm font-semibold text-[#151515] transition-colors hover:bg-[#6662ff] hover:text-white">
            Search
          </button>
        </form>

        <p className="mb-6 text-sm text-[#5b6475]">{result.total} published {kind}{result.total === 1 ? '' : 's'}.</p>

        {items.length === 0 ? (
          <div className="rounded-[10px] border border-dashed border-[#cbd5e1] bg-white px-6 py-12 text-center">
            <p className="text-[15px] font-medium text-[var(--color-text-on-light)]">
              {search ? `No ${kind}s match “${search}”.` : `No ${kind}s have been published yet.`}
            </p>
            <p className="mt-2 text-sm text-[#6b7280]">Check back soon — new resources are added regularly.</p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((item) => {
              const p = priceMap.get(item.id)
              const amount = Number(p?.price ?? 0)
              const strike = p?.strike_through != null ? Number(p.strike_through) : null
              return (
                <Link key={item.id} href={item.href} aria-label={`View ${item.title} details`} className="group flex h-full flex-col overflow-hidden rounded-[10px] bg-white shadow-[0_1px_3px_rgba(16,27,47,0.08)] ring-1 ring-[var(--color-border)] transition-all hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(16,27,47,0.12)] hover:ring-[#6662ff] no-underline">
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#e8edf3]">
                    {(item.cover && coverUrls[item.cover]) || item.artwork ? (
                      <SmartImage src={(item.cover && coverUrls[item.cover]) || item.artwork || ''} alt="" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" fallbackClassName="h-full w-full" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#101b2f] to-[#16243e] text-2xl font-bold text-[#00a3ff]">
                        {item.title.slice(0, 1)}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5b6475]">{item.category}</p>
                    <h3 className="mt-1.5 line-clamp-2 text-[16px] font-bold leading-snug text-[var(--color-text-on-light)]">{item.title}</h3>
                    {item.description ? <p className="mt-2 line-clamp-2 text-[13px] leading-5 text-[#5b6475]">{item.description}</p> : null}
                    <div className="mt-auto flex items-end justify-between gap-2 pt-4">
                      <div>
                        {amount > 0 ? (
                          <>
                            {strike && strike > amount ? <span className="mr-2 text-xs text-[#9aa3b2] line-through">{p?.currency} {strike.toFixed(2)}</span> : null}
                            <span className="text-[15px] font-bold text-[var(--color-text-on-light)]">{p?.currency || 'USD'} {amount.toFixed(2)}</span>
                          </>
                        ) : <span className="text-[15px] font-bold text-[#00a3ff]">Free</span>}
                      </div>
                      <span className="text-[13px] font-semibold text-[#6662ff]">View details →</span>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        )}

        {pages > 1 ? (
          <nav aria-label={`${kind} pages`} className="mt-10 flex flex-wrap items-center justify-center gap-2 text-sm">
            {current > 1 ? (
              <Link className="rounded-[6px] border border-[var(--color-border)] bg-white px-4 py-2 no-underline text-[var(--color-text-on-light)]" href={`${basePath}?page=${current - 1}${queryString}`}>← Previous</Link>
            ) : null}
            <span className="px-3 text-[#5b6475]">Page {current} of {pages}</span>
            {current < pages ? (
              <Link className="rounded-[6px] border border-[var(--color-border)] bg-white px-4 py-2 no-underline text-[var(--color-text-on-light)]" href={`${basePath}?page=${current + 1}${queryString}`}>Next →</Link>
            ) : null}
          </nav>
        ) : null}
      </div>
    </section>
  )
}
