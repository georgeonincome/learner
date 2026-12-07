import Link from 'next/link'
import { listPosts, type PostRow } from '@/lib/content'
import { query } from '@/lib/turso'
import { CONTAINER } from '@/lib/layout'

/** A few captured excerpts are stylesheet blobs, not copy. */
function cleanExcerpt(raw: string): string {
  const s = String(raw || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()
  const marker = Math.min(...['#nprogress', '@media'].map((m) => s.indexOf(m)).filter((n) => n >= 0))
  const clean = (Number.isFinite(marker) ? s.slice(0, marker) : s).replace(/[{}]/g, ' ').replace(/\s+/g, ' ').trim()
  return clean.length > 190 ? `${clean.slice(0, 187).trimEnd()}…` : clean
}

/** DB-backed blog list. Drafts are excluded by `listPosts`. */
export async function BlogGrid({ heading, pageSize = 12 }: { heading?: string; pageSize?: number }) {
  const { posts } = await listPosts({ page: 1, pageSize }).catch(() => ({ posts: [] as PostRow[] }))
  const ids = posts.map((p: any) => p.cover_media_id).filter(Boolean) as string[]
  let covers: Record<string, string> = {}
  if (ids.length) {
    const placeholders = ids.map(() => '?').join(',')
    const rows = await query<{ id: string; url: string }>(`SELECT id, url FROM media WHERE id IN (${placeholders})`, ids).catch(() => [])
    covers = Object.fromEntries(rows.map((m) => [m.id, m.url]))
  }

  return (
    <section className="bg-[#f4f4f4] py-10 md:py-[50px]" aria-label="Blog posts">
      <div className={CONTAINER}>
        {heading ? <h2 className="mb-6 text-[28px] font-bold text-[var(--color-text-on-light)]">{heading}</h2> : null}
        {posts.length === 0 ? (
          <p className="text-sm text-[#5b6475]">No published articles yet.</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <Link key={post.id} href={`/blog/${post.slug}`} className="group block overflow-hidden rounded-[10px] bg-white shadow-[0_1px_3px_rgba(16,27,47,0.08)] ring-1 ring-[var(--color-border)] transition-shadow hover:shadow-[0_8px_24px_rgba(16,27,47,0.12)] no-underline">
                <div className="aspect-[16/9] overflow-hidden bg-[#e8edf3]">
                  {post.cover_media_id && covers[post.cover_media_id] ? (
                    <img src={covers[post.cover_media_id]} alt="" className="h-full w-full object-cover transition-transform group-hover:scale-[1.03]" loading="lazy" />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-[#101b2f] text-3xl font-bold text-[#00a3ff]">{post.title.slice(0, 1)}</div>
                  )}
                </div>
                <div className="p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#5b6475]">
                    {new Date(post.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                  <h3 className="mt-2 line-clamp-2 text-[18px] font-bold leading-snug text-[var(--color-text-on-light)]">{post.title}</h3>
                  {cleanExcerpt(post.excerpt) ? <p className="mt-2 line-clamp-3 text-[13px] leading-6 text-[#5b6475]">{cleanExcerpt(post.excerpt)}</p> : null}
                  <span className="mt-4 inline-block text-[13px] font-semibold text-[#6662ff]">Read article →</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
