import { SmartImage } from '@/components/site/SmartImage'
import Link from 'next/link'
import type { Metadata } from 'next'
import { listPosts, listCategories } from '@/lib/content'
import { buildMetadata, collectionPageLd, breadcrumbLd } from '@/lib/seo'
import { JsonLd } from '@/components/seo/JsonLd'
import { SiteHeaderServer } from '@/components/layout/SiteHeaderServer'
import { Footer } from '@/components/layout/Footer'
import { CONTAINER } from '@/lib/layout'
import { query } from '@/lib/turso'

export const revalidate = 3600

export const metadata: Metadata = buildMetadata({
  title: 'Blog — tips & strategies for digital business',
  description: 'Practical articles on freelancing, content creation, digital marketing and growing an online business from SavvyPro.',
  path: '/blog',
})

/** Some captured excerpts contain stylesheet blobs (#nprogress { … }) rather
 *  than copy. Strip markup/CSS so cards never show walls of code. */
function cleanExcerpt(raw: string): string {
  let s = (raw || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()
  const blob = s.indexOf('#nprogress')
  if (blob >= 0) s = s.slice(0, blob).replace(/[{}]/g, ' ').replace(/\s+/g, ' ').trim()
  if (s.includes('@media') || s.includes('{')) s = s.split('{')[0]?.replace(/\s+/g, ' ').trim() ?? ''
  return s.length > 190 ? `${s.slice(0, 187).trimEnd()}…` : s
}

export default async function BlogListPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string; category?: string }> }) {
  const sp = await searchParams
  const page = Math.max(1, Number(sp.page) || 1)
  const cats = await listCategories()
  const catId = sp.category ? cats.find((c) => c.slug === sp.category)?.id : undefined
  const { posts, total, pages } = await listPosts({ page, pageSize: 12, categoryId: catId })
  const q = (sp.q ?? '').toLowerCase()
  const filtered = q ? posts.filter((p) => p.title.toLowerCase().includes(q) || p.excerpt.toLowerCase().includes(q)) : posts

  // Resolve real cover images from the media library in one query.
  const ids = filtered.map((p) => p.cover_media_id).filter((v): v is string => !!v)
  const media = ids.length
    ? await query<{ id: string; url: string }>(`SELECT id, url FROM media WHERE id IN (${ids.map(() => '?').join(',')})`, ids).catch(() => [])
    : []
  const covers = new Map(media.map((m) => [String(m.id), m.url]))
  const catName = (id: number | null) => cats.find((c) => c.id === id)?.name ?? 'Article'
  const [featured, ...rest] = filtered

  return (
    <>
      <SiteHeaderServer />
      <main id="__next-content" className="bg-white">
        {/* Reference blog hero band. */}
        <section className="relative overflow-hidden bg-[#fafafa] pb-[50px] pt-[80px] md:pt-[100px]">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#3040c4]/10 blur-3xl" />
          <div className={CONTAINER}>
            <p className="mb-2 text-xl font-bold leading-[1.2] text-[#3040C4]">Our Blog</p>
            <h1 className="mb-5 max-w-3xl text-[30px] font-extrabold leading-[1.2] text-[#1B164F] md:text-[42px]">
              Resources for makers and creatives to learn, sell and grow
            </h1>
            <p className="max-w-2xl text-[17px] leading-[1.7] text-[#606060] md:text-[19px]">
              Learn how to grow and scale your online course business using our online course platform.
            </p>
          </div>
        </section>

        <div className={`${CONTAINER} py-12 md:py-16`}>
          <form action="/blog" method="get" role="search" className="mb-4 flex flex-wrap gap-2">
            <input name="q" defaultValue={sp.q ?? ''} placeholder="Search articles…" className="min-w-[220px] flex-1 rounded-[8px] border border-[var(--color-border)] bg-white px-4 py-3 text-[14px] outline-none focus:border-[#6662ff]" />
            <button type="submit" className="rounded-[8px] bg-[#6662ff] px-6 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-[#5753f0]">Search</button>
          </form>

          <nav aria-label="Categories" className="mb-10 flex flex-wrap gap-2">
            <Link href="/blog" className={`no-underline rounded-full border px-4 py-1.5 text-[13px] font-medium transition-colors ${!catId ? 'border-[#6662ff] bg-[#6662ff] text-white' : 'border-[var(--color-border)] text-[#5b6475] hover:border-[#6662ff]'}`}>All articles</Link>
            {cats.map((c) => (
              <Link key={c.id} href={`/blog/category/${c.slug}/${c.id}`} className={`no-underline rounded-full border px-4 py-1.5 text-[13px] font-medium transition-colors ${catId === c.id ? 'border-[#6662ff] bg-[#6662ff] text-white' : 'border-[var(--color-border)] text-[#5b6475] hover:border-[#6662ff]'}`}>{c.name}</Link>
            ))}
          </nav>

          {filtered.length === 0 ? (
            <div className="rounded-[12px] border border-dashed border-[var(--color-border)] py-16 text-center">
              <p className="text-[16px] font-semibold text-[var(--color-text-on-light)]">No articles found{q ? ` for “${sp.q}”` : ''}.</p>
              <p className="mt-2 text-[14px] text-[#5b6475]">Try another search or browse all articles.</p>
              <Link href="/blog" className="mt-5 inline-flex rounded-full bg-[#6662ff] px-6 py-2.5 text-[13px] font-semibold text-white no-underline">View all articles</Link>
            </div>
          ) : (
            <>
              {featured ? (
                <Link href={`/blog/${featured.slug}`} className="no-underline">
                  <article className="mb-8 grid overflow-hidden rounded-[12px] border border-[var(--color-border)] bg-white transition-shadow hover:shadow-[0_8px_30px_rgba(16,27,47,0.09)] md:grid-cols-[1.05fr_1fr]">
                    {featured.cover_media_id && covers.get(String(featured.cover_media_id)) ? (
                      <SmartImage src={covers.get(String(featured.cover_media_id)) ?? ''} alt="" className="h-64 w-full object-cover md:h-full" fallbackClassName="h-64 w-full" />
                    ) : (
                      <div className="flex h-64 items-center justify-center bg-gradient-to-br from-[#eef0ff] to-[#f8f8ff] font-hero text-5xl font-bold text-[#c7c9f5] md:h-full">{catName(featured.category_id).slice(0, 1)}</div>
                    )}
                    <div className="flex flex-col justify-center p-7 md:p-10">
                      <div className="mb-3 flex items-center gap-3">
                        <span className="rounded-full bg-[#e6f1fb] px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-[#0077b6]">Featured</span>
                        <span className="text-[12px] uppercase tracking-wide text-[#8b8b93]">{catName(featured.category_id)}</span>
                      </div>
                      <h2 className="font-hero text-[24px] font-bold leading-snug text-[#1B164F] md:text-[30px]">{featured.title}</h2>
                      {cleanExcerpt(featured.excerpt) ? <p className="mt-4 text-[15px] leading-7 text-[#5b6475]">{cleanExcerpt(featured.excerpt)}</p> : null}
                      <span className="mt-6 text-[14px] font-semibold text-[#6662ff]">Read article →</span>
                    </div>
                  </article>
                </Link>
              ) : null}

              {rest.length ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {rest.map((p) => {
                    const cover = p.cover_media_id ? covers.get(String(p.cover_media_id)) : null
                    return (
                      <Link key={p.id} href={`/blog/${p.slug}`} className="no-underline">
                        <article className="flex h-full flex-col overflow-hidden rounded-[10px] border border-[var(--color-border)] bg-white transition-all hover:-translate-y-0.5 hover:border-[#6662ff] hover:shadow-[0_8px_24px_rgba(16,27,47,0.08)]">
                          {cover ? (
                            <SmartImage src={cover} alt="" className="h-44 w-full object-cover" fallbackClassName="h-44 w-full" />
                          ) : (
                            <div className="flex h-44 items-center justify-center bg-gradient-to-br from-[#eef0ff] to-[#f8f8ff] font-hero text-5xl font-bold text-[#c7c9f5]">{p.title.slice(0, 1)}</div>
                          )}
                          <div className="flex flex-1 flex-col p-5">
                            <span className="text-[11px] font-bold uppercase tracking-wide text-[#6662ff]">{catName(p.category_id)}</span>
                            <h3 className="mt-2 font-heading text-[17px] font-bold leading-snug text-[var(--color-text-on-light)]">{p.title}</h3>
                            {cleanExcerpt(p.excerpt) ? <p className="mt-2 flex-1 text-[13px] leading-6 text-[#5b6475]">{cleanExcerpt(p.excerpt)}</p> : <div className="flex-1" />}
                            <span className="mt-5 text-[13px] font-semibold text-[#6662ff]">Read article →</span>
                          </div>
                        </article>
                      </Link>
                    )
                  })}
                </div>
              ) : null}
            </>
          )}

          {pages > 1 ? (
            <nav aria-label="Pagination" className="mt-12 flex flex-wrap items-center justify-center gap-2">
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <Link key={n} href={`/blog?page=${n}${q ? `&q=${encodeURIComponent(sp.q!)}` : ''}`} className={`no-underline flex h-9 w-9 items-center justify-center rounded-[8px] border text-[13px] font-medium ${n === page ? 'border-[#6662ff] bg-[#6662ff] text-white' : 'border-[var(--color-border)] text-[#5b6475] hover:border-[#6662ff]'}`}>{n}</Link>
              ))}
            </nav>
          ) : null}
          <p className="mt-8 text-center text-[12px] text-[#9ca3af]">{total} article{total === 1 ? '' : 's'}</p>
        </div>
      </main>
      <Footer />
      <JsonLd data={[
        collectionPageLd({ name: 'SavvyPro Blog', description: 'Tips and strategies for digital business.', path: '/blog', items: posts.map((p) => ({ name: p.title, path: `/blog/${p.slug}` })) }),
        breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }]),
      ]} />
    </>
  )
}
