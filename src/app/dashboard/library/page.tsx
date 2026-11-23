import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getCurrentUserId } from '@/lib/session'
import { query } from '@/lib/turso'
import { listBooks, parseJson } from '@/lib/content'
import { hasBookAccess } from '@/lib/access'
import { listBookProgress, bookPercent } from '@/lib/books'
import { DashboardShell } from '../_components/DashboardShell'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'My Library — SavvyPro', description: 'Books and digital products you own.' }

/** Library: owned books (purchased, claimed or membership-accessible). */
export default async function LibraryPage() {
  const uid = await getCurrentUserId()
  if (!uid) redirect('/signin?callbackUrl=/dashboard/library')
  const [books, grants] = await Promise.all([
    listBooks(),
    query<{ entity_id: number }>("SELECT entity_id FROM access_grants WHERE auth_user_id = ? AND entity_type = 'book'", [uid]),
  ])
  const ownedIds = new Set(grants.map((g) => Number(g.entity_id)))
  const owned = []
  for (const book of books) {
    const access = await hasBookAccess(uid, book)
    if (access.allowed && (ownedIds.has(book.id) || book.access === 'free' || access.reason === 'membership')) {
      owned.push(book)
    }
  }

  const ownedRows = await Promise.all(
    owned.map(async (book) => ({ book, progress: await listBookProgress(uid, book.id) })),
  )

  return (
    <DashboardShell active={null} contentClassName="p-7">
      <h1 className="mb-2 text-[22px] font-bold text-[#111]">My Library</h1>
      <p className="mb-7 text-[13px] text-[#6b7280]">Every book and digital product you have access to.</p>

      {owned.length === 0 ? (
        <div className="rounded-[10px] border border-[#e6e6e6] py-16 text-center">
          <p className="mb-4 text-[13px] text-[#6b7280]">Your library is empty. Claim a free book to get started.</p>
          <Link href="/books" className="no-underline inline-block rounded-[6px] bg-[#6662ff] px-5 py-2.5 text-[13px] font-medium text-white">Browse books</Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {ownedRows.map(({ book, progress }) => {
            const chapters = parseJson<{ title: string }[]>(book.chapters, [])
            const percent = bookPercent(progress, chapters.length)
            return (
              <Link key={book.id} href={`/student/books/${book.slug}/read`} className="no-underline block rounded-[10px] border border-[#e6e6e6] bg-white p-5 transition-colors hover:border-[#6662ff]">
                <p className="mb-1 text-[11px] uppercase tracking-wide text-[#9ca3af]">{book.format}</p>
                <h2 className="mb-1 text-[15px] font-bold text-[#111]">{book.title}</h2>
                <p className="text-[12px] text-[#6b7280]">{book.author} · {chapters.length} chapters</p>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#e6e6e6]">
                  <div className="h-full bg-[#6662ff]" style={{ width: `${percent}%` }} />
                </div>
                <p className="mt-1.5 text-[11px] text-[#6b7280]">{percent}% read · Continue reading →</p>
              </Link>
            )
          })}
        </div>
      )}
    </DashboardShell>
  )
}
