import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getBook, getPrices, parseJson, type BookChapter } from '@/lib/content'
import { getCurrentUserId } from '@/lib/session'
import { hasBookAccess } from '@/lib/access'
import { ClaimFreeButton } from '@/components/commerce/CheckoutButton'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const book = await getBook(slug)
  if (!book) return { title: 'Book not found' }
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
  if (!book) notFound()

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
    <div className="min-h-screen bg-white text-[#212529]">
      <header className="fixed left-0 top-0 z-30 flex h-[56px] w-full items-center justify-between bg-[#00192a] px-[25px]">
        <div className="flex items-center gap-3">
          <Link href="/" aria-label="Home" className="text-white no-underline">
            <span className="block h-[33px] w-[170px] rounded bg-white/10 text-center text-xs font-semibold leading-[33px]">SavvyPro</span>
          </Link>
          <span className="hidden max-w-[500px] truncate text-sm font-medium text-white md:block">{book.title}</span>
        </div>
        <Link href="/books" aria-label="Close reader" className="flex h-8 w-8 items-center justify-center rounded-full text-white hover:text-[#c7c7c7]">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </Link>
      </header>

      <aside className="fixed left-0 top-[56px] z-20 hidden h-[calc(100vh-56px)] w-[400px] overflow-auto border-r border-[#d1d7dc] bg-white lg:block">
        <nav aria-label="Table of contents" className="bg-white">
          <div className="border-b border-[#d1d7dc] p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#5b6475]">{book.format} · {book.author}</p>
            <p className="mt-1 text-sm font-semibold text-[#212529]">{book.title}</p>
          </div>
          <ul className="py-2">
            {chapters.map((c, i) => {
              const open = i < visible.length
              return (
                <a key={i} href={`#chapter-${i}`} aria-disabled={!open}
                  className={`relative block rounded-md px-4 py-3 pl-[53px] text-[13px] leading-snug transition-colors ${open ? 'text-[#4c4c4b] hover:bg-black/5' : 'cursor-not-allowed text-[#94a3b8]'}`}>
                  <span aria-hidden className={`absolute left-0 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-[10px] font-semibold ring-1 ring-[#d1d7dc] ${open ? 'bg-[#f7f9fa] text-[#4c4c4b]' : 'bg-[#f7f9fa] text-[#94a3b8]'}`}>
                    {open ? i + 1 : '🔒'}
                  </span>
                  <span className="block text-[15px] font-medium text-[#4c4c4b]">{c.title}</span>
                </a>
              )
            })}
          </ul>
        </nav>
      </aside>

      <main className="ml-0 mt-[56px] min-h-[calc(100vh-56px)] bg-white pb-[74px] lg:ml-[400px]">
        <div className="mx-auto max-w-[900px] px-4 py-10">
          <div className="mb-6 flex items-center gap-2 text-xs text-[#5b6475]">
            <Link href="/books" className="text-[#5b6475] no-underline hover:text-[#6662ff]">Books</Link>
            <span>/</span>
            <span className="font-medium text-[#212529]">{book.title}</span>
          </div>

          <header className="mb-8 border-b border-[#d4d4d4] pb-4">
            <p className="mb-1 text-xs uppercase tracking-wide text-[#5b6475]">{book.format} · {book.author}</p>
            <h1 className="text-[28px] font-bold leading-tight text-[#212529]">{book.title}</h1>
            {book.description ? <p className="mt-2 text-sm leading-6 text-[#5b6475]">{book.description}</p> : null}
          </header>

          {access.allowed && book.file_media_id ? (
            <div className="mb-8 rounded-lg border border-[#d1d7dc] bg-[#f7f9fa] p-5">
              <p className="mb-3 text-sm text-[#4c4c4b]">Your copy is ready — read online or download the {book.format} file.</p>
              <a href={`/api/media/file?mediaId=${encodeURIComponent(book.file_media_id)}&bookId=${book.id}&download=1`}
                className="no-underline inline-block rounded-[5px] bg-[#00a3ff] px-5 py-2.5 text-sm font-semibold text-[#151515] hover:bg-[#3b3b3b] hover:text-white">
                Download {book.format}
              </a>
            </div>
          ) : null}

          {!free && !access.allowed && locked > 0 ? (
            <div className="mb-8 rounded-lg border border-[#d1d7dc] bg-[#f7f9fa] p-5 text-center">
              <p className="mb-4 text-sm text-[#4c4c4b]">{locked} more chapters are in the full book.</p>
              <ClaimFreeButton entityType="book" entityId={book.id} label="Add to my library — free" className="max-w-xs mx-auto" />
              {!uid ? <p className="mt-3 text-xs text-[#94a3b8]">Sign in and verify your email to add it to your library.</p> : null}
            </div>
          ) : null}

          <div className="space-y-8">
            {visible.map((chapter, i) => (
              <section key={i} id={`chapter-${i}`} className="scroll-mt-24">
                <h2 className="mb-3 text-xl font-bold text-[#212529]">Chapter {i + 1}: {chapter.title}</h2>
                <p className="whitespace-pre-line text-base leading-8 text-[#333]">{chapter.body}</p>
              </section>
            ))}
            {!visible.length ? <p className="text-sm text-[#94a3b8]">Preview chapters are being prepared.</p> : null}
          </div>

          <div className="mt-10 flex items-center justify-between border-t border-[#d1d7dc] pt-5 text-sm">
            <Link href="/books" className="text-[#5b6475] no-underline hover:text-[#6662ff]">← All books</Link>
            <span className="text-[#94a3b8]">{visible.length} of {chapters.length} chapters</span>
          </div>
        </div>
      </main>
    </div>
  )
}
