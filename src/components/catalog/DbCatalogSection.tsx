import Link from 'next/link'
import { listBooksPaged, listCourses } from '@/lib/content'
import { CONTAINER } from '@/lib/layout'

/**
 * DB-backed catalogue strip appended to the captured public catalogue pages.
 * Both lists are paginated server-side — with 1,000+ books the previous
 * unlimited `listBooks()` call dominated `/books` response time.
 */
export async function DbCatalogSection({
  type, search = '', page = 1,
}: {
  type: 'course' | 'book'
  search?: string
  page?: number
}) {
  const pageSize = 12
  const result = type === 'course'
    ? await listCourses({ search, page, pageSize }).catch(() => ({ courses: [], total: 0, page: 1, pages: 1 }))
    : await listBooksPaged({ search, page, pageSize }).catch(() => ({ books: [], total: 0, page: 1, pages: 1 }))

  const items = 'courses' in result
    ? result.courses.map((c) => ({ id: c.id, title: c.title, subtitle: c.category || 'Course', href: `/course-detail/${c.slug}/${c.id}` }))
    : result.books.map((b) => ({ id: b.id, title: b.title, subtitle: `${b.author} · ${b.format}`, href: `/read/${b.slug}` }))

  const basePath = type === 'course' ? '/courses' : '/books'
  const query = search ? `&q=${encodeURIComponent(search)}` : ''
  const pages = result.pages ?? 1
  const current = result.page ?? 1

  return (
    <section className="border-t border-[var(--color-border)] bg-white py-12">
      <div className={CONTAINER}>
        <h2 className="mb-2 text-[24px] font-bold text-[var(--color-text-on-light)]">
          {type === 'course' ? 'All courses' : 'All books'}
        </h2>
        <p className="mb-8 text-[14px] text-[var(--color-text-secondary)]">
          {result.total ?? 0} {type}{result.total === 1 ? '' : 's'} currently published.
        </p>
        <form action={basePath} method="get" className="mb-8 flex max-w-md gap-2">
          <input name="q" defaultValue={search} placeholder={`Search ${type}s…`} className="w-full rounded-[8px] border border-[var(--color-border)] px-4 py-2 text-sm text-[var(--color-text-on-light)]" />
          <button type="submit" className="rounded-[8px] bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white">Search</button>
        </form>
        {items.length === 0 ? (
          <p className="text-[14px] text-[var(--color-text-muted)]">
            {search ? `No ${type}s match “${search}”.` : `No ${type}s have been published yet.`}
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <Link key={item.id} href={item.href} className="no-underline block rounded-[10px] border border-[var(--color-border)] bg-white p-5 transition-colors hover:border-[var(--color-primary)]">
                <p className="text-[12px] uppercase tracking-wide text-[var(--color-text-muted)]">{item.subtitle}</p>
                <h3 className="mt-2 text-[16px] font-bold text-[var(--color-text-on-light)]">{item.title}</h3>
                <p className="mt-3 text-[13px] font-medium text-[var(--color-primary)]">View {type} →</p>
              </Link>
            ))}
          </div>
        )}
        {pages > 1 ? (
          <nav aria-label={`${type} pages`} className="mt-8 flex flex-wrap items-center gap-2 text-sm">
            {current > 1 ? <Link className="rounded border border-[var(--color-border)] px-3 py-1.5 no-underline" href={`${basePath}?page=${current - 1}${query}`}>← Previous</Link> : null}
            <span className="text-[var(--color-text-muted)]">Page {current} of {pages}</span>
            {current < pages ? <Link className="rounded border border-[var(--color-border)] px-3 py-1.5 no-underline" href={`${basePath}?page=${current + 1}${query}`}>Next →</Link> : null}
          </nav>
        ) : null}
      </div>
    </section>
  )
}
