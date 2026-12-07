import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getPost, listPosts, listCategories } from '@/lib/content'
import { buildMetadata, blogPostingLd, breadcrumbLd } from '@/lib/seo'
import { JsonLd } from '@/components/seo/JsonLd'
import { SiteHeaderServer } from '@/components/layout/SiteHeaderServer'
import { CONTAINER } from '@/lib/layout'
import { sanitizeChapterHtml } from '@/lib/markdown'

export const revalidate = 3600
export const dynamicParams = true

export async function generateStaticParams() {
  // DB may be unavailable at build time (e.g. an env var is scoped to runtime
  // only). With dynamicParams = true the pages render on demand instead.
  try {
    const { posts } = await listPosts({ pageSize: 500 })
    return posts.map((p) => ({ slug: p.slug }))
  } catch {
    return []
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const post = await getPost(slug)
  if (!post) return buildMetadata({ title: 'Post not found', description: 'This article does not exist.', path: `/blog/${slug}`, noIndex: true })
  return buildMetadata({
    title: post.seo_title || post.title,
    description: post.seo_description || post.excerpt,
    path: `/blog/${slug}`,
    ogImage: post.og_image,
    noIndex: !!post.no_index,
    type: 'article',
  })
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = await getPost(slug)
  if (!post || post.status !== 'published') notFound()
  const cats = await listCategories()
  const cat = cats.find((c) => c.id === post.category_id)
  const { posts: recent } = await listPosts({ pageSize: 4 })
  const related = recent.filter((p) => p.slug !== post.slug).slice(0, 3)

  // A few seeded posts contain only captured stylesheet text rather than
  // article copy. Never render raw CSS as prose; show an honest empty state.
  const hasArticleMarkup = /<(?:h1|h2|h3|p|ul|ol|img|blockquote)\b/i.test(post.body)
  const body = hasArticleMarkup ? sanitizeChapterHtml(post.body) : ''
  const toc = [...body.matchAll(/<h([23])[^>]*>([\s\S]*?)<\/h\1>/gi)]
    .map((m) => ({ level: m[1] ?? '2', text: (m[2] ?? '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim() }))
    .filter((item) => item.text)

  return (
    <>
      <SiteHeaderServer />
      <main id="__next-content" className="bg-white">
        <section className="bg-[#6662ff] py-[100px] text-white">
          <div className={`${CONTAINER} text-center`}>
            <nav className="mb-6 flex flex-wrap justify-center gap-2 text-xs text-white/80">
              <Link href="/" className="no-underline hover:text-white">Home</Link><span>/</span>
              <Link href="/blog" className="no-underline hover:text-white">Blog</Link>
              {cat ? <><span>/</span><Link href={`/blog/category/${cat.slug}/${cat.id}`} className="no-underline hover:text-white">{cat.name}</Link></> : null}
            </nav>
            {cat ? <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-white/80">{cat.name}</p> : null}
            <h1 className="mx-auto mb-4 max-w-4xl font-heading text-3xl font-bold leading-tight text-white md:text-5xl">{post.title}</h1>
            <p className="text-sm text-white/80">By {post.author} · {new Date(post.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
        </section>
        <section className="bg-white py-10">
          <div className={`${CONTAINER} grid gap-8 lg:grid-cols-[190px_minmax(0,1fr)_260px]`}>
            <aside className="hidden lg:block">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-[#5b6475]">In this article</p>
              <ul className="m-0 list-none space-y-2 p-0 text-[13px] leading-5 text-[#5b6475]">
                {toc.map((item, i) => <li key={i} className={item.level === 'h3' ? 'pl-3' : ''}>{item.text}</li>)}
              </ul>
            </aside>
            {body ? (
              <article className="lena-prose min-w-0 text-base leading-relaxed text-[var(--color-text-on-light)]" dangerouslySetInnerHTML={{ __html: body }} />
            ) : (
              <p className="text-sm text-[#5b6475]">The full article text for this post is not available in the catalogue yet.</p>
            )}
            <aside className="hidden lg:block">
              <h2 className="mb-4 font-heading text-base font-bold text-[var(--color-text-on-light)]">Related Posts</h2>
              <ul className="m-0 list-none space-y-4 p-0">
                {related.map((p) => (
                  <li key={p.id}>
                    <Link href={`/blog/${p.slug}`} className="flex gap-3 no-underline hover:underline">
                      <span className="text-[13px] leading-5 text-[var(--color-text-on-light)]">{p.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </section>
      </main>
      <JsonLd data={[
        blogPostingLd({ title: post.title, description: post.excerpt, slug: post.slug, author: post.author, datePublished: post.created_at, dateModified: post.updated_at }),
        breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }, { name: post.title, path: `/blog/${post.slug}` }]),
      ]} />
    </>
  )
}
