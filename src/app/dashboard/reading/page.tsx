import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getCurrentUserId } from '@/lib/session'
import { query } from '@/lib/turso'
import { listBooks } from '@/lib/content'
import { listBookProgress, bookPercent } from '@/lib/books'
import { listReadingHistory } from '@/lib/reading'
import { DashboardShell } from '../_components/DashboardShell'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Reading progress — SavvyPro', description: 'Your book progress, bookmarks, highlights and notes.' }

/** All reading state is scoped to the signed-in learner and stored in Turso. */
export default async function ReadingProgressPage() {
  const uid = await getCurrentUserId()
  if (!uid) redirect('/signin?callbackUrl=/dashboard/reading')

  const [books, bookmarks, highlights, notes, history] = await Promise.all([
    listBooks(),
    query<{ book_id: string; chapter_index: number; label: string; created_at: string }>(
      'SELECT book_id, chapter_index, label, created_at FROM bookmarks WHERE auth_user_id = ? ORDER BY created_at DESC LIMIT 100', [uid],
    ).catch(() => []),
    query<{ book_id: string; chapter_index: number; text: string; color: string }>(
      'SELECT book_id, chapter_index, text, color FROM highlights WHERE auth_user_id = ? ORDER BY created_at DESC LIMIT 100', [uid],
    ).catch(() => []),
    query<{ book_id: string; chapter_index: number; content: string }>(
      'SELECT book_id, chapter_index, content FROM notes WHERE auth_user_id = ? ORDER BY created_at DESC LIMIT 100', [uid],
    ).catch(() => []),
    listReadingHistory(uid, 20).catch(() => []),
  ])

  const progress = await Promise.all(books.map(async (book) => ({
    book,
    rows: await listBookProgress(uid, book.id),
  })))
  const active = progress.filter((p) => p.rows.length > 0)

  return (
    <DashboardShell active={null} contentClassName="p-7">
      <h1 className="mb-2 text-[22px] font-bold text-[#111]">Reading progress</h1>
      <p className="mb-7 text-[13px] text-[#6b7280]">Resume a book, or revisit your bookmarks, highlights and notes.</p>

      <section className="mb-8">
        <h2 className="mb-3 text-[16px] font-semibold text-[var(--color-text-on-light)]">My books</h2>
        {active.length === 0 ? (
          <p className="text-[13px] text-[#6b7280]">You have not started a book yet. <Link className="text-[#6662ff] no-underline" href="/dashboard/library">Open your library →</Link></p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {active.map(({ book, rows }) => {
              const chapters = Array.isArray(book.chapters) ? book.chapters : JSON.parse(book.chapters || '[]')
              const percent = bookPercent(rows, chapters.length)
              return (
                <Link key={book.id} href={`/student/books/${book.slug}/read`} className="no-underline block rounded-[10px] border border-[#e6e6e6] bg-white p-4">
                  <p className="text-[14px] font-semibold text-[#111]">{book.title}</p>
                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#eee]">
                    <div className="h-full bg-[#6662ff]" style={{ width: `${percent}%` }} />
                  </div>
                  <p className="mt-2 text-[11px] text-[#6b7280]">{percent}% complete · Resume reading →</p>
                </Link>
              )
            })}
          </div>
        )}
      </section>

      <div className="grid gap-6 md:grid-cols-3">
        <section className="rounded-[10px] border border-[#e6e6e6] bg-white p-4">
          <h2 className="mb-3 text-[15px] font-semibold">Bookmarks</h2>
          {bookmarks.length ? bookmarks.map((b, i) => <p key={i} className="border-t border-[#eee] py-2 text-[12px] text-[#4b5563]">{b.label || `Chapter ${b.chapter_index + 1}`}</p>) : <p className="text-[12px] text-[#9ca3af]">None yet.</p>}
        </section>
        <section className="rounded-[10px] border border-[#e6e6e6] bg-white p-4">
          <h2 className="mb-3 text-[15px] font-semibold">Highlights</h2>
          {highlights.length ? highlights.map((h, i) => <p key={i} className="border-t border-[#eee] py-2 text-[12px] text-[#4b5563]">“{h.text}”</p>) : <p className="text-[12px] text-[#9ca3af]">None yet.</p>}
        </section>
        <section className="rounded-[10px] border border-[#e6e6e6] bg-white p-4">
          <h2 className="mb-3 text-[15px] font-semibold">Notes</h2>
          {notes.length ? notes.map((n, i) => <p key={i} className="border-t border-[#eee] py-2 text-[12px] text-[#4b5563]">{n.content}</p>) : <p className="text-[12px] text-[#9ca3af]">None yet.</p>}
        </section>
      </div>

      {history.length ? (
        <section className="mt-8">
          <h2 className="mb-3 text-[16px] font-semibold text-[var(--color-text-on-light)]">Recent reading</h2>
          <div className="rounded-[10px] border border-[#e6e6e6] bg-white p-4 text-[12px] text-[#4b5563]">
            {history.map((h: any, i: number) => <p key={i} className="border-b border-[#eee] py-1.5">Book #{h.book_id} · chapter {(h.chapter_index ?? 0) + 1} · {h.created_at}</p>)}
          </div>
        </section>
      ) : null}
    </DashboardShell>
  )
}
