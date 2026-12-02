import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Library, Users, UsersRound, BookOpen, Award, ArrowRight, Clock3 } from 'lucide-react'
import { getCurrentUserId, getSessionUser } from '@/lib/session'
import { listEnrollments, listProgress } from '@/lib/learning'
import { getCourse, getCurriculum, getBook } from '@/lib/content'
import { listCertificates } from '@/lib/certificates'
import { query } from '@/lib/turso'
import { DashboardShell } from './_components/DashboardShell'

export const dynamic = 'force-dynamic'

/** Student home: the three reference summary tiles plus a real learning overview. */
export default async function DashboardPage() {
  const uid = await getCurrentUserId()
  if (!uid) redirect('/signin?callbackUrl=/dashboard')

  const session = await getSessionUser()
  const [enrollments, progressRows, memberships, groups, certificates, bookGrants] = await Promise.all([
    listEnrollments(uid),
    listProgress(uid),
    query<{ id: string }>('SELECT id FROM memberships WHERE auth_user_id = ? AND status = ?', [uid, 'active']).catch(() => []),
    query<{ id: string }>('SELECT id FROM community_posts WHERE author_name = ?', [session?.name ?? '']).catch(() => []),
    listCertificates(uid).catch(() => []),
    query<{ entity_id: string }>("SELECT entity_id FROM access_grants WHERE auth_user_id = ? AND entity_type = 'book' ORDER BY created_at DESC LIMIT 6", [uid]).catch(() => []),
  ])

  const courses = await Promise.all(enrollments.map(async (enrollment) => {
    const course = await getCourse(enrollment.course_id)
    if (!course) return null
    const curriculum = await getCurriculum(course.id)
    const lessonIds = curriculum.flatMap((c) => c.lessons.map((l) => String(l.id)))
    const done = lessonIds.filter((id) => progressRows.some((r) => r.lesson_id === id && r.completed === 1)).length
    const percent = lessonIds.length ? Math.round((done / lessonIds.length) * 100) : 0
    return { id: course.id, slug: course.slug, title: course.title, percent, done, total: lessonIds.length }
  }))
  const activeCourses = courses.filter(Boolean) as NonNullable<typeof courses[number]>[]

  const bookRows = await Promise.all(bookGrants.map((grant) => getBook(grant.entity_id)))
  const books = bookRows.filter((book): book is NonNullable<typeof book> => book !== null)

  const stats = [
    { label: 'Courses', value: enrollments.length, href: '/dashboard/courses', icon: Library, iconBg: '#e7f1e8', iconColor: '#c46b74' },
    { label: 'Communities', value: memberships.length, href: '/dashboard/community', icon: UsersRound, iconBg: '#e7f1e8', iconColor: 'var(--color-primary)' },
    { label: 'Group', value: groups.length, href: '/community', icon: Users, iconBg: '#e4f3e6', iconColor: '#3cb733' },
  ]

  return (
    <DashboardShell active="Dashboard" contentClassName="p-7">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        {stats.map(({ label, value, href, icon: Icon, iconBg, iconColor }) => (
          <Link
            key={label}
            href={href}
            aria-label={`${label}: ${value}. Open ${label}`}
            className="ui-focus flex h-[250px] cursor-pointer flex-col items-center justify-center rounded-[10px] border border-[var(--color-light-gray)] bg-[var(--color-light-gray)] px-4 text-center no-underline shadow-[0_1px_2px_rgba(16,24,40,.06)] transition-all hover:-translate-y-0.5 hover:border-[var(--color-primary)] hover:shadow-md focus-visible:border-[var(--color-primary)]"
          >
            <span aria-hidden="true" className="flex h-[78px] w-[78px] items-center justify-center rounded-full" style={{ background: iconBg, color: iconColor }}>
              <Icon size={34} strokeWidth={1.6} />
            </span>
            <span className="mt-6 text-[28px] font-bold leading-none text-[#111]">{value}</span>
            <span className="mt-5 text-[16px] text-[var(--color-text-on-light)]">{label}</span>
          </Link>
        ))}
      </div>

      <section className="mt-10">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-lg font-bold text-[var(--color-text-on-light)]">Continue learning</h2>
            <p className="text-[13px] text-[#5b6475]">Pick up where you left off.</p>
          </div>
          <Link href="/dashboard/courses" className="inline-flex items-center gap-1 text-[13px] font-medium text-[var(--color-primary)] no-underline">All courses <ArrowRight size={14} /></Link>
        </div>
        {activeCourses.length ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {activeCourses.map((course) => (
              <Link key={course.id} href={`/dashboard/course/${course.id}`} className="rounded-xl border border-[var(--color-light-gray)] bg-white p-5 no-underline transition-colors hover:border-[var(--color-primary)]">
                <h3 className="line-clamp-2 text-[15px] font-semibold text-[var(--color-text-on-light)]">{course.title}</h3>
                <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-light-gray)]">
                  <div className="h-full rounded-full bg-[var(--color-primary)]" style={{ width: `${course.percent}%` }} />
                </div>
                <div className="mt-2 flex items-center justify-between text-[12px] text-[#5b6475]">
                  <span>{course.done} of {course.total} lessons complete</span>
                  <span className="font-semibold text-[var(--color-text-on-light)]">{course.percent}%</span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-[#cbd5e1] bg-white p-8 text-center">
            <Clock3 size={24} className="mx-auto text-[#94a3b8]" />
            <p className="mt-3 text-[14px] font-medium text-[var(--color-text-on-light)]">No courses in progress yet.</p>
            <Link href="/courses" className="mt-2 inline-block text-[13px] font-medium text-[var(--color-primary)] no-underline">Browse courses →</Link>
          </div>
        )}
      </section>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <section>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-heading text-lg font-bold text-[var(--color-text-on-light)]">My library</h2>
            <Link href="/dashboard/library" className="inline-flex items-center gap-1 text-[13px] font-medium text-[var(--color-primary)] no-underline">Library <ArrowRight size={14} /></Link>
          </div>
          {books.length ? (
            <ul className="m-0 list-none space-y-2 p-0">
              {books.map((book) => (
                <li key={book.id}>
                  <Link href={`/student/books/${book.slug}/read`} className="flex items-center gap-3 rounded-lg border border-[var(--color-light-gray)] bg-white p-4 no-underline hover:border-[var(--color-primary)]">
                    <BookOpen size={18} className="text-[var(--color-primary)]" />
                    <span className="min-w-0 flex-1 truncate text-[14px] font-medium text-[var(--color-text-on-light)]">{book.title}</span>
                    <span className="text-[12px] text-[#5b6475]">Read →</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-xl border border-dashed border-[#cbd5e1] bg-white p-6 text-center text-[13px] text-[#5b6475]">
              No books in your library yet. <Link href="/books" className="text-[var(--color-primary)] no-underline">Explore books →</Link>
            </div>
          )}
        </section>

        <section>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-heading text-lg font-bold text-[var(--color-text-on-light)]">Certificates</h2>
            <Link href="/dashboard/certificates" className="inline-flex items-center gap-1 text-[13px] font-medium text-[var(--color-primary)] no-underline">All certificates <ArrowRight size={14} /></Link>
          </div>
          {certificates.length ? (
            <ul className="m-0 list-none space-y-2 p-0">
              {certificates.slice(0, 5).map((cert) => (
                <li key={cert.id} className="flex items-center gap-3 rounded-lg border border-[var(--color-light-gray)] bg-white p-4">
                  <Award size={18} className="text-emerald-600" />
                  <span className="min-w-0 flex-1 truncate text-[14px] font-medium text-[var(--color-text-on-light)]">{cert.course_title}</span>
                  <span className="text-[12px] text-[#5b6475]">{new Date(cert.issued_at).toLocaleDateString()}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-xl border border-dashed border-[#cbd5e1] bg-white p-6 text-center text-[13px] text-[#5b6475]">
              Certificates are awarded when you complete every lesson in a course.
            </div>
          )}
        </section>
      </div>
    </DashboardShell>
  )
}
