import Link from 'next/link'
import { redirect, notFound } from 'next/navigation'
import { getBook, parseJson, getCurriculum, type BookChapter, type LessonRow } from '@/lib/content'
import { getCurrentUserId } from '@/lib/session'
import { hasBookAccess } from '@/lib/access'
import { listBookProgress, bookPercent } from '@/lib/books'
import { WatchSidebar } from '@/components/learning/WatchSidebar'
import { ReaderBottomBar, ReaderTopBar } from '@/components/learning/ReaderChrome'
import { ReaderTools } from '@/components/learning/ReaderTools'
import { AddToCartButton } from '@/components/commerce/CheckoutButton'
import bookCourses from '@/content/book-courses.json'
import { safeChapterHtml } from '@/lib/markdown'
import { LessonDiscussion } from '@/components/learning/LessonDiscussion'

export const dynamic = 'force-dynamic'

/** Lesson bodies live in the lesson `content` JSON (empty in the reference archive). */
function lessonBody(l: LessonRow): string {
  try {
    const c = JSON.parse(l.content || '{}')
    return String(c.html || c.text || c.body || '')
  } catch {
    return ''
  }
}

/**
 * Build the readable chapter list. The reference delivers each book as a course, so
 * the course curriculum supplies the real chapter structure; the book's own chapter
 * text (src/content/books.json) is merged in by title and any remaining owned
 * chapters are appended so no captured text is lost.
 */
async function readableChapters(book: { slug: string; chapters: string }): Promise<BookChapter[]> {
  const own = parseJson<BookChapter[]>(book.chapters, [])
  const courseId = (bookCourses as unknown as Record<string, number>)[book.slug]
  if (!courseId) return own
  const curriculum = await getCurriculum(courseId)
  const lessons = curriculum.flatMap((c) => c.lessons)
  if (!lessons.length) return own

  const ownByTitle = new Map(own.map((o) => [o.title.trim().toLowerCase(), o.body]))
  const derived: BookChapter[] = lessons.map((l) => ({
    title: l.title,
    body: lessonBody(l) || ownByTitle.get(l.title.trim().toLowerCase()) || '',
  }))
  const covered = new Set(lessons.map((l) => l.title.trim().toLowerCase()))
  const extra = own.filter((o) => !covered.has(o.title.trim().toLowerCase()))
  return [...derived, ...extra]
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const book = await getBook(slug)
  if (!book || book.status !== 'published') return { title: 'Book not found' }
  return { title: book.seo_title || `${book.title} — ${book.author}`, description: book.seo_description || book.description }
}

/** Book reading engine — the shared lesson reader with per-chapter progress. */
export default async function BookWatchPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ chapter?: string }>
}) {
  const { slug } = await params
  const { chapter } = await searchParams
  const book = await getBook(slug)
  if (!book || book.status !== 'published') notFound()

  const uid = await getCurrentUserId()
  if (!uid) redirect(`/signin?callbackUrl=/student/books/${book.slug}/read`)

  const allChapters = await readableChapters(book)
  const access = await hasBookAccess(uid, book)
  // Entitlements are enforced on the SERVER: a signed-in user without access
  // may only see the configured preview, never the full paid book.
  const preview = Math.max(0, Math.min(book.preview_chapters ?? 0, allChapters.length))
  const visibleChapters = access.allowed ? allChapters : allChapters.slice(0, preview)
  const lockedCount = allChapters.length - visibleChapters.length
  const chapters = visibleChapters
  const progress = await listBookProgress(uid, book.id)
  const current = Math.max(0, Math.min(chapters.length - 1, Number(chapter ?? (progress.find((p) => !p.completed)?.chapter_index ?? 0))))
  const chapterRow = chapters[current]
  if (!chapterRow) notFound()
  const percent = bookPercent(progress, chapters.length)
  // Markdown/HTML chapters are sanitised by the shared server-side pipeline.
  const chapterHtml = safeChapterHtml(chapterRow)
  const next = current < chapters.length - 1 ? current + 1 : null
  const done = new Set(progress.filter((p) => p.completed === 1).map((p) => String(p.chapter_index)))

  return (
    <div className="min-h-screen bg-white text-[var(--color-text-on-light)]">
      <ReaderTopBar title={book.title} percent={percent} closeHref="/books" />

      <WatchSidebar
        chapters={[{
          id: 1,
          title: book.title,
          lessons: chapters.map((c, i) => ({ id: i, title: c.title, lesson_type: 'text' })),
        }]}
        activeLessonId={current}
        completedIds={done}
        percent={percent}
        courseId={book.id}
        basePath="/student/books"
        hrefTemplate={`/student/books/${book.slug}/read?chapter={id}`}
        notesBookId={book.id}
      />

      <main className="ml-0 min-h-screen bg-white pb-[74px] pt-[72px] xl:ml-[400px]">
        <div className="relative mx-auto max-w-[980px] px-[22px]">
          {/* Reference lesson title: bottom border, no grey chip. */}
          <h1 className="mb-[10px] border-b border-[#d4d4d4] pb-2 text-[20px] font-semibold text-[var(--color-text-on-light)]">
            Chapter {current + 1}: {chapterRow.title}
          </h1>
          <ReaderTools bookId={book.id} chapterIndex={current}>
            <div className="mt-6">
              {chapterHtml ? (
                <div className="lena-prose reader-prose" dangerouslySetInnerHTML={{ __html: chapterHtml }} />
              ) : chapterRow.body ? (
                <p className="whitespace-pre-line text-[var(--color-text-on-light)]">{chapterRow.body}</p>
              ) : (
                <p className="text-[#6b7280]">
                  This chapter has no text in the captured reference archive — only its title
                  and lesson type were published. The chapter is listed so the book&apos;s
                  structure is preserved.
                </p>
              )}
            </div>
          </ReaderTools>

          <nav aria-label="Chapter navigation" className="mt-8 flex items-center justify-between text-[13px]">
            {current > 0 ? (
              <Link href={`/student/books/${book.slug}/read?chapter=${current - 1}`} className="text-[#6662ff] no-underline">← Previous chapter</Link>
            ) : <span />}
            {current < chapters.length - 1 ? (
              <Link href={`/student/books/${book.slug}/read?chapter=${current + 1}`} className="text-[#6662ff] no-underline">Next chapter →</Link>
            ) : <span className="text-[#9ca3af]">End of book</span>}
          </nav>
          <section className="mt-10 border-t border-[var(--color-border)] pt-6">
            <h2 className="mb-2 text-[16px] font-semibold text-[var(--color-text-on-light)]">About this book</h2>
            <p className="mb-6 text-[13px] leading-6 text-[#4b5563]">{book.description || 'No description has been provided.'}</p>
            <h2 className="mb-2 text-[16px] font-semibold text-[var(--color-text-on-light)]">Discussion</h2>
            <LessonDiscussion lessonId={`book-${book.id}-${current}`} />
          </section>

          {!access.allowed && lockedCount > 0 ? (
            <div className="mt-8 rounded-lg border border-[var(--color-border)] bg-[var(--color-light-gray)] p-5 text-center">
              <p className="mb-4 text-sm text-[#4c4c4b]">{lockedCount} more chapters are in the full book.</p>
              <AddToCartButton entityType="book" entityId={book.id} className="mx-auto max-w-xs" />
            </div>
          ) : null}
        </div>
      </main>

      <ReaderBottomBar
        bookId={book.id}
        chapterIndex={current}
        nextHref={next !== null ? `/student/books/${book.slug}/read?chapter=${next}` : undefined}
        completed={done.has(String(current))}
      />
    </div>
  )
}
