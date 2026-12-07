import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getBook, getPrices, parseJson, type BookChapter } from '@/lib/content'
import { getCurrentUserId } from '@/lib/session'
import { hasBookAccess } from '@/lib/access'
import { AddToCartButton, ClaimFreeButton } from '@/components/commerce/CheckoutButton'
import { WatchSidebar } from '@/components/learning/WatchSidebar'
import { ReaderTopBar } from '@/components/learning/ReaderChrome'
import { safeChapterHtml } from '@/lib/markdown'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const book = await getBook(slug)
  if (!book || book.status !== 'published') return { title: 'Book not found' }
  return {
    title: book.seo_title || `${book.title} — ${book.author}`,
    description: book.seo_description || book.description,
    alternates: book.canonical ? { canonical: book.canonical } : undefined,
    robots: book.no_index ? { index: false } : undefined,
  }
}

/**
 * Book reader — reference course-watch layout (READER_ENGINE_SPECIFICATION.md):
 * fixed 56px top menu (#00192a), 400px chapter sidebar, white content column.
 * Books are free lead magnets in the reference, so all chapters are readable.
 */
export default async function ReadBookPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const book = await getBook(slug)
  // Publishing lifecycle: only published books are publicly discoverable.
  if (!book || book.status !== 'published') notFound()

  const chapters = parseJson<BookChapter[]>(book.chapters, [])
  const uid = await getCurrentUserId()
  const access = await hasBookAccess(uid, book)
  const prices = await getPrices('book', book.id)
  const price = prices.find((p) => p.is_default) ?? prices[0]
  const amount = Number(price?.price ?? 0)
  const free = book.access === 'free' || amount <= 0 || price?.price_type === 'FREE'

  const preview = Math.max(0, Math.min(book.preview_chapters, chapters.length))
  const visible = free || access.allowed ? chapters : chapters.slice(0, preview)
  const locked = chapters.length - visible.length

  return (
    <div className="min-h-screen bg-white text-[var(--color-text-on-light)]">
      <ReaderTopBar title={book.title} percent={0} closeHref="/books" />

      <WatchSidebar
        chapters={[{
          id: 1,
          title: 'START HERE',
          lessons: chapters.map((c, i) => ({ id: i, title: c.title, lesson_type: 'text' })),
        }]}
        activeLessonId={-1}
        completedIds={new Set<string>()}
        percent={0}
        courseId={book.id}
        basePath="/read"
        hrefTemplate="#chapter-{id}"
      />

      <main className="ml-0 min-h-screen bg-white pb-[74px] pt-[72px] xl:ml-[400px]">
        <div className="mx-auto max-w-[900px] px-[22px]">
          <h1 className="inline-block bg-[#f0f0f0] px-5 py-[18px] text-[13px] font-semibold text-[var(--color-text-on-light)]">{book.title}</h1>

          {access.allowed && book.file_media_id ? (
            <div className="mb-8 rounded-lg border border-[var(--color-border)] bg-[var(--color-light-gray)] p-5">
              <p className="mb-3 text-sm text-[#4c4c4b]">Your copy is ready — read online or download the {book.format} file.</p>
              <a href={`/api/media/file?mediaId=${encodeURIComponent(book.file_media_id)}&bookId=${book.id}&download=1`}
                className="no-underline inline-block rounded-[5px] bg-[#00a3ff] px-5 py-2.5 text-sm font-semibold text-[#151515] hover:bg-[#3b3b3b] hover:text-white">
                Download {book.format}
              </a>
            </div>
          ) : null}

          {!free && !access.allowed && locked > 0 ? (
            <div className="mb-8 rounded-lg border border-[var(--color-border)] bg-[var(--color-light-gray)] p-5 text-center">
              <p className="mb-4 text-sm text-[#4c4c4b]">{locked} more chapters are in the full book.</p>
              <ClaimFreeButton entityType="book" entityId={book.id} label="Add to my library — free" className="max-w-xs mx-auto" />
              <AddToCartButton entityType="book" entityId={book.id} className="max-w-xs mx-auto mt-2" />
              {!uid ? <p className="mt-3 text-xs text-[#94a3b8]">Sign in and verify your email to add it to your library.</p> : null}
            </div>
          ) : null}

          <div className="space-y-8">
            {visible.map((chapter, i) => {
              const html = safeChapterHtml(chapter)
              // A few captured chapters hold stylesheet blobs instead of prose.
              // Never print raw CSS to the reader.
              const body = String(chapter.body || '')
              const cssAt = Math.min(
                ...['#nprogress', '@media'].map((marker) => body.indexOf(marker)).filter((n) => n >= 0),
              )
              const plainBody = Number.isFinite(cssAt) ? body.slice(0, cssAt).trim() : body
              return (
                <section key={i} id={`chapter-${i}`} className="scroll-mt-24">
                  <h2 className="mb-[10px] border-b border-[#d4d4d4] pb-2 text-[20px] font-semibold text-[var(--color-text-on-light)]">Chapter {i + 1}: {chapter.title}</h2>
                  {html ? (
                    <div className="lena-prose reader-prose" dangerouslySetInnerHTML={{ __html: html }} />
                  ) : plainBody ? (
                    <p className="whitespace-pre-line text-[15px] leading-[32px] text-[var(--color-text-on-light)]">{plainBody}</p>
                  ) : (
                    <p className="text-[14px] italic text-[#5b6475]">Chapter text is being prepared.</p>
                  )}
                </section>
              )
            })}
            {!visible.length ? <p className="text-sm text-[#94a3b8]">Preview chapters are being prepared.</p> : null}
          </div>

          <div className="mt-10 flex items-center justify-between border-t border-[var(--color-border)] pt-5 text-sm">
            <Link href="/books" className="text-[#5b6475] no-underline hover:text-[#6662ff]">← All books</Link>
            <Link href={`/student/books/${book.slug}/read`} className="text-[#5b6475] no-underline hover:text-[#6662ff]">Open the reading engine →</Link>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-[var(--color-border)] pt-2 text-xs text-[#94a3b8]">
            <span>{visible.length} of {chapters.length} chapters</span>
          </div>
        </div>
      </main>
    </div>
  )
}
