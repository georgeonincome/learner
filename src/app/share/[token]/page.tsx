import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getValidLessonShare } from '@/lib/shares'
import { getCourse, getLesson } from '@/lib/content'
import { SiteHeaderServer } from '@/components/layout/SiteHeaderServer'
import { CONTAINER } from '@/lib/layout'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Shared lesson — SavvyPro' }

/**
 * Public share landing. It exposes only a title and a link back to the watch
 * surface; lesson content is never rendered here and still requires access.
 */
export default async function SharedLessonPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const share = await getValidLessonShare(token)
  if (!share) notFound()
  const [course, lesson] = await Promise.all([
    getCourse(share.course_id),
    getLesson(Number(share.lesson_id)).catch(() => null),
  ])
  if (!course) notFound()

  return (
    <>
      <SiteHeaderServer />
      <main className={`${CONTAINER} py-14`}>
        <div className="mx-auto max-w-2xl rounded-[10px] border border-[var(--color-border)] bg-white p-8 text-center">
          <p className="text-[12px] font-semibold uppercase tracking-wide text-[#6662ff]">Shared lesson</p>
          <h1 className="mt-3 text-[24px] font-bold text-[var(--color-text-on-light)]">{lesson?.title ?? course.title}</h1>
          <p className="mt-2 text-[14px] text-[#5b6475]">from {course.title}</p>
          <p className="mt-4 text-[13px] text-[#6b7280]">
            Sign in with an account that has access to open this lesson. Sharing this link does not grant access.
          </p>
          <Link
            href={`/student/courses/${course.id}/watch/${share.lesson_id}`}
            className="mt-6 inline-block rounded-[10px] bg-[#6662ff] px-6 py-3 text-[14px] font-semibold text-white no-underline hover:bg-[#3a34df]"
          >
            Open lesson →
          </Link>
        </div>
      </main>
    </>
  )
}
