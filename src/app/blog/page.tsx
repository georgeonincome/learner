import Link from 'next/link'
import type { Metadata } from 'next'
import { listPosts, listCategories } from '@/lib/content'
import { buildMetadata, collectionPageLd, breadcrumbLd } from '@/lib/seo'
import { JsonLd } from '@/components/seo/JsonLd'
import { SiteHeaderServer } from '@/components/layout/SiteHeaderServer'
import { Footer } from '@/components/layout/Footer'
import { CONTAINER } from '@/lib/layout'

export const revalidate = 3600

export const metadata: Metadata = buildMetadata({
  title: 'Blog — tips & strategies for digital business',
  description: 'Practical articles on freelancing, content creation, digital marketing and growing an online business from SavvyPro.',
  path: '/blog',
})

export default async function BlogListPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string; category?: string }> }) {
  const sp = await searchParams
  const page = Math.max(1, Number(sp.page) || 1)
  const cats = await listCategories()
  const catId = sp.category ? cats.find((c) => c.slug === sp.category)?.id : undefined
  const { posts, total, pages } = await listPosts({ page, pageSize: 12, categoryId: catId })
  const q = (sp.q ?? '').toLowerCase()
  const filtered = q ? posts.filter((p) => p.title.toLowerCase().includes(q) || p.excerpt.toLowerCase().includes(q)) : posts

  return (
    <>
      <SiteHeaderServer />
      {/* Reference blog hero: var(--color-light-gray) band, blue "Our Blog" label, #1B164F
          headline and 19px #606060 intro. */}
      <main id="__next-content" className="bg-white">
        <section className="bg-[#fafafa] pb-[50px] pt-[80px] md:pt-[100px]">
          <div className={CONTAINER}>
            <p className="mb-2 text-xl font-bold leading-[1.2] text-[#3040C4]">Our Blog</p>
            <h1 className="mb-5 text-[30px] font-extrabold leading-[1.2] text-[#1B164F] md:text-[40px]">
              Resources for makers and creatives to learn, sell and grow
            </h1>
            <p className="mb-5 max-w-[90%] text-[19px] leading-[1.6] text-[#606060]">
              Learn how to grow and scale your online course business using our online course platform.
            </p>
          </div>
        </section>
        <div className={`${CONTAINER} py-10 md:py-16`}>
          <form action="/blog" method="get" className="flex gap-2 flex-wrap mb-8">
            <input name="q" defaultValue={sp.q ?? ''} placeholder="Search articles…" className="flex-1 min-w-[220px] rounded-[8px] border border-[var(--color-border)] bg-white px-4 py-2.5 text-sm text-[var(--color-text-on-light)] outline-none focus:border-[var(--color-primary)]" />
            <button type="submit" className="rounded-[8px] bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white text-sm font-medium px-5 py-2.5 cursor-pointer">Search</button>
          </form>
          <div className="flex gap-2 flex-wrap mb-10">
            <Link href="/blog" className={`no-underline text-sm px-4 py-1.5 rounded-full border ${!catId ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]' : 'border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)]'}`}>All</Link>
            {cats.map((c) => (
              <Link key={c.id} href={`/blog/category/${c.slug}/${c.id}`} className={`no-underline text-sm px-4 py-1.5 rounded-full border ${catId === c.id ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]' : 'border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)]'}`}>{c.name}</Link>
            ))}
          </div>
          {filtered.length === 0 ? (
            <p className="text-[#6b7280] py-12 text-center">No articles found{q ? ` for “${sp.q}”` : ''}.</p>
          ) : (
            <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((p) => (
                <Link key={p.id} href={`/blog/${p.slug}`} className="no-underline rounded-[10px] border border-[var(--color-border)] bg-white p-5 flex flex-col gap-3 hover:border-[var(--color-primary)] transition-colors">
                  <span className="text-xs uppercase tracking-wide text-[#6b7280]">{cats.find((c) => c.id === p.category_id)?.name ?? 'Blog'}</span>
                  <span className="font-heading font-bold text-lg text-[var(--color-text-on-light)] leading-snug">{p.title}</span>
                  <span className="text-sm text-[var(--color-text-secondary)] leading-relaxed">{p.excerpt}</span>
                  <span className="text-sm font-medium text-[var(--color-primary)] mt-auto">Read article →</span>
                </Link>
              ))}
            </div>
          )}
          {pages > 1 ? (
            <div className="flex gap-2 justify-center mt-12">
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <Link key={n} href={`/blog?page=${n}${q ? `&q=${encodeURIComponent(sp.q!)}` : ''}`} className={`no-underline w-9 h-9 flex items-center justify-center rounded-[8px] border text-sm ${n === page ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]' : 'border-[var(--color-border-card)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)]'}`}>{n}</Link>
              ))}
            </div>
          ) : null}
          <p className="text-xs text-[var(--color-text-muted)] text-center mt-6">{total} article{total === 1 ? '' : 's'}</p>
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
