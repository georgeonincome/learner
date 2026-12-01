import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { getCurrentUserId } from '@/lib/session'
import { listProgress } from '@/lib/learning'
import { getCourse, getCurriculum, getPrices } from '@/lib/content'
import { hasEntityAccess } from '@/lib/access'
import { CheckoutButton, EnrollFreeButton } from '@/components/commerce/CheckoutButton'
import { DashboardShell } from '../../_components/DashboardShell'

export const dynamic = 'force-dynamic'

const TYPE_LABEL: Record<string, string> = {
  video: 'Video', text: 'Reading', audio: 'Audio', pdf: 'PDF',
  download: 'Download', asgmt: 'Assignment', quiz: 'Quiz',
}

/** Course dashboard — real DB curriculum, real progress, access-gated. */
export default async function DashboardCoursePage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = await params
  const course = await getCourse(courseId)
  if (!course) notFound()

  const uid = await getCurrentUserId()
  if (!uid) redirect(`/signin?callbackUrl=/dashboard/course/${course.id}`)
  const [curriculum, progress, access, prices] = await Promise.all([
    getCurriculum(course.id), listProgress(uid), hasEntityAccess(uid, 'course', course.id), getPrices('course', course.id),
  ])
  const all = curriculum.flatMap((c) => c.lessons)
  const ids = all.map((l) => String(l.id))
  const done = (id: number | string) => progress.some((p) => p.lesson_id === String(id) && p.completed === 1)
  const percent = ids.length ? Math.round((ids.filter(done).length / ids.length) * 100) : 0
  const nextLesson = all.find((l) => !done(l.id)) ?? all[0]
  const defaultPrice = prices.find((p) => p.is_default) ?? prices[0]
  const isFree = !defaultPrice || Number(defaultPrice.price) <= 0 || defaultPrice.price_type === 'FREE'

  return (
    <DashboardShell active="Courses" contentClassName="p-7">
      <h1 className="mb-2 text-[22px] font-bold text-[#111]">{course.title}</h1>
      <p className="mb-8 text-[13px] text-[#6b7280]">{course.short_description || course.description}</p>

      {!access.allowed ? (
        <div className="rounded-[10px] border border-[#e6e6e6] bg-white p-6 text-center">
          <h2 className="mb-2 text-[17px] font-bold text-[#111]">
            {isFree ? 'Enrol to start learning' : 'This course is not in your library yet'}
          </h2>
          <p className="mb-5 text-[13px] text-[#6b7280]">
            {isFree ? 'It is free — enrol and start the first lesson now.'
              : `${defaultPrice?.currency ?? 'USD'} ${Number(defaultPrice?.price ?? 0).toFixed(2)} · ${all.length} lessons · ${curriculum.length} chapters`}
          </p>
          {isFree ? (
            <EnrollFreeButton courseId={String(course.id)} label="Enrol free" className="max-w-xs mx-auto" />
          ) : (
            <CheckoutButton entityType="course" entityId={course.id} currency={defaultPrice?.currency}
              className="max-w-xs mx-auto" label={`Buy ${defaultPrice?.currency ?? 'USD'} ${Number(defaultPrice?.price ?? 0).toFixed(2)}`} />
          )}
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {nextLesson ? (
              <Link href={`/student/courses/${course.id}/watch/${nextLesson.id}`}
                className="no-underline block rounded-[6px] bg-[#6662ff] px-5 py-4 text-center text-[14px] font-semibold text-white">
                {percent > 0 ? 'Resume where you left off' : 'Start the first lesson'} →
              </Link>
            ) : null}
            {curriculum.map(({ chapter, lessons }, ci) => (
              <div key={chapter.id} className="rounded-[10px] border border-[#e6e6e6] bg-white p-4">
                <h2 className="mb-3 text-[15px] font-bold text-[#111]">{ci + 1}. {chapter.title}</h2>
                <div className="space-y-2">
                  {lessons.map((lesson, i) => (
                    <div key={lesson.id} className="flex items-center justify-between rounded-[6px] border border-[#e6e6e6] bg-[#fafafa] p-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px]"
                          style={{ background: done(lesson.id) ? '#6662ff' : '#fff', color: done(lesson.id) ? '#fff' : 'var(--color-text-on-light)' }}>
                          {done(lesson.id) ? '✓' : i + 1}
                        </span>
                        <span className="truncate text-[13px] text-[var(--color-text-on-light)]">{lesson.title}</span>
                        <span className="shrink-0 text-[10px] uppercase text-[#9ca3af]">{TYPE_LABEL[lesson.lesson_type] ?? lesson.lesson_type}</span>
                      </div>
                      <Link href={`/student/courses/${course.id}/watch/${lesson.id}`}
                        className="no-underline shrink-0 text-[13px] font-medium text-[#6662ff]">{done(lesson.id) ? 'Review' : 'Open'}</Link>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-4 lg:col-span-4">
            <div className="rounded-[10px] border border-[#e6e6e6] bg-white p-4">
              <h3 className="mb-3 text-[15px] font-bold text-[#111]">Progress</h3>
              <div className="mb-1 flex justify-between text-[12px]">
                <span className="text-[#6b7280]">Overall</span>
                <span className="text-[var(--color-text-on-light)]">{percent}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-[#e6e6e6]">
                <div className="h-2 rounded-full bg-[#6662ff]" style={{ width: `${percent}%` }} />
              </div>
              <p className="mt-3 text-[11px] text-[#9ca3af]">{ids.filter(done).length} / {ids.length} lessons completed</p>
            </div>
            <div className="rounded-[10px] border border-[#e6e6e6] bg-[#fafafa] p-4">
              <h3 className="mb-2 text-[15px] font-bold text-[#111]">Certificate</h3>
              <p className="mb-3 text-[13px] text-[#6b7280]">
                {percent === 100 ? 'Course complete — your certificate is ready.' : 'Complete every lesson to earn your certificate.'}
              </p>
              <Link href="/dashboard/certificates" className="no-underline text-[13px] font-medium text-[#6662ff]">View certificates</Link>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  )
}
