import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getCurrentUserId } from '@/lib/session'
import { query } from '@/lib/turso'
import { getCourse, getLesson } from '@/lib/content'
import { DashboardShell } from '../_components/DashboardShell'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'My assignments — SavvyPro' }

interface SubmissionRow {
  id: string
  lesson_id: number
  text: string
  grade: number | null
  feedback: string
  status: string
  released: number
  resubmit_count: number
  attempt: number
  graded_at: string | null
  created_at: string
}

/** Session-scoped submission history; grades stay hidden until released. */
export default async function AssignmentsPage() {
  const uid = await getCurrentUserId()
  if (!uid) redirect('/signin?callbackUrl=/dashboard/assignments')
  const submissions = await query<SubmissionRow>(
    `SELECT id, lesson_id, text, grade, feedback, status, released, resubmit_count,
            attempt, graded_at, created_at
       FROM assignment_submissions WHERE uid = ?
      ORDER BY created_at DESC, attempt DESC LIMIT 100`,
    [uid],
  )
  const rows = await Promise.all(submissions.map(async (s) => {
    const lesson = await getLesson(s.lesson_id)
    const course = lesson ? await getCourse(lesson.course_id) : null
    return { submission: s, lesson, course }
  }))

  return (
    <DashboardShell active="Assignments" contentClassName="p-7">
      <h1 className="mb-2 text-[22px] font-bold text-[#111]">My assignments</h1>
      <p className="mb-6 text-[13px] text-[#6b7280]">
        Your submission history. Grades and instructor feedback appear here once released.
      </p>

      {rows.length === 0 ? (
        <div className="rounded-[10px] border border-[#e6e6e6] p-10 text-center">
          <p className="text-[13px] text-[#6b7280]">You have not submitted any assignments yet.</p>
          <Link href="/dashboard/courses" className="no-underline mt-4 inline-block text-[13px] text-[#6662ff]">
            Go to my courses
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {rows.map(({ submission: s, lesson, course }) => {
            const released = s.released === 1
            return (
              <article key={s.id} className="rounded-[10px] border border-[#e6e6e6] bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-[15px] font-semibold text-[var(--color-text-on-light)]">{lesson?.title || `Lesson #${s.lesson_id}`}</h2>
                    <p className="text-[12px] text-[#6b7280]">
                      {course?.title || (lesson ? `Course #${lesson.course_id}` : 'Course unavailable')}
                      {' · '}Attempt #{s.attempt}
                      {s.resubmit_count ? ` · ${s.resubmit_count} resubmission(s)` : ''}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="inline-block rounded-full bg-[#f5f6fa] px-3 py-1 text-[12px] font-medium capitalize text-[#4b5563]">
                      {s.status.replace(/_/g, ' ')}
                    </span>
                    <p className="mt-1 text-[12px] text-[#9ca3af]">{new Date(s.created_at).toLocaleString()}</p>
                  </div>
                </div>

                <p className="mt-3 whitespace-pre-line text-[13px] leading-6 text-[var(--color-text-on-light)]">{s.text || '—'}</p>

                <div className="mt-4 grid gap-3 border-t border-[#ececef] pt-4 sm:grid-cols-2">
                  <div>
                    <p className="text-[12px] font-semibold text-[#4b5563]">Grade</p>
                    <p className="text-[14px] text-[var(--color-text-on-light)]">
                      {released ? (s.grade == null ? 'Not graded' : s.grade) : 'Pending release'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[12px] font-semibold text-[#4b5563]">Feedback</p>
                    <p className="whitespace-pre-line text-[13px] text-[var(--color-text-on-light)]">
                      {released ? (s.feedback || 'No feedback provided') : 'Pending release'}
                    </p>
                  </div>
                </div>
                {s.status === 'needs_resubmission' ? (
                  <p className="mt-3 text-[12px] text-[#6662ff]">
                    Your instructor requested a resubmission — open the lesson to submit a new attempt.
                  </p>
                ) : null}
                {lesson && course ? (
                  <Link href={`/student/courses/${course.id}/watch/${lesson.id}`}
                    className="mt-3 inline-block text-[13px] text-[#6662ff] no-underline hover:underline">
                    Open lesson →
                  </Link>
                ) : null}
              </article>
            )
          })}
        </div>
      )}
    </DashboardShell>
  )
}
