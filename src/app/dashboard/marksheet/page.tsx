import { redirect } from 'next/navigation'
import { getCurrentUserId } from '@/lib/session'
import { query } from '@/lib/turso'
import { getCourse, getCurriculum } from '@/lib/content'
import { listEnrollments } from '@/lib/learning'
import { DashboardShell } from '../_components/DashboardShell'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Mark sheet — SavvyPro' }

/**
 * Mark sheet built only from recorded results: quiz submissions, graded
 * assignments and lesson completion. No grading rules are invented here.
 */
export default async function MarksheetPage() {
  const uid = await getCurrentUserId()
  if (!uid) redirect('/signin?callbackUrl=/dashboard/marksheet')

  const [enrollments, quizzes, assignments, progress] = await Promise.all([
    listEnrollments(uid),
    query<{ lesson_id: string; score: number; passed: number; created_at: string }>(
      'SELECT lesson_id, score, passed, created_at FROM quiz_submissions WHERE uid = ?', [uid],
    ).catch(() => []),
    // `released` is added by the grading migration; fall back for older DBs.
    query<{ lesson_id: string; grade: number | null; feedback: string; status: string; released: number }>(
      'SELECT lesson_id, grade, feedback, status, released FROM assignment_submissions WHERE uid = ?', [uid],
    ).catch(async () => (await query<{ lesson_id: string; grade: number | null; feedback: string; status: string }>(
      'SELECT lesson_id, grade, feedback, status FROM assignment_submissions WHERE uid = ?', [uid],
    )).map((a) => ({ ...a, released: a.grade != null ? 1 : 0 }))),
    query<{ lesson_id: string; completed: number }>(
      'SELECT lesson_id, completed FROM lesson_progress WHERE auth_user_id = ? AND completed = 1', [uid],
    ).catch(() => []),
  ])

  const rows: { course: string; lesson: string; type: string; result: string; feedback: string }[] = []
  for (const enrollment of enrollments) {
    const course = await getCourse(enrollment.course_id)
    if (!course) continue
    const curriculum = await getCurriculum(course.id)
    for (const chapter of curriculum) {
      for (const lesson of chapter.lessons) {
        const id = String(lesson.id)
        const quiz = quizzes.find((q) => String(q.lesson_id) === id)
        const assignment = assignments.find((a) => String(a.lesson_id) === id)
        const done = progress.some((p) => String(p.lesson_id) === id)
        if (!quiz && !assignment && !done) continue
        const result = quiz
          ? `${Number(quiz.score).toFixed(0)}% — ${quiz.passed ? 'Passed' : 'Not passed'}`
          : assignment
            ? assignment.released && assignment.grade != null
              ? `${Number(assignment.grade).toFixed(0)} — ${assignment.status}`
              : `${assignment.status} — result not released`
            : done ? 'Completed' : '—'
        rows.push({
          course: course.title,
          lesson: lesson.title,
          type: quiz ? 'Quiz' : assignment ? 'Assignment' : 'Lesson',
          result,
          feedback: assignment?.released ? assignment.feedback ?? '' : '',
        })
      }
    }
  }

  return (
    <DashboardShell active={null} contentClassName="p-7">
      <h1 className="mb-2 text-[22px] font-bold text-[#111]">Mark sheet</h1>
      <p className="mb-7 text-[13px] text-[#6b7280]">Recorded quiz scores, assignment grades and lesson completion.</p>
      {rows.length === 0 ? (
        <p className="text-[13px] text-[#6b7280]">No results have been recorded yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-[10px] border border-[#e6e6e6] bg-white">
          <table className="w-full text-left text-[13px]">
            <thead className="border-b border-[#e6e6e6] text-[#6b7280]">
              <tr><th className="p-3">Course</th><th className="p-3">Lesson</th><th className="p-3">Type</th><th className="p-3">Result</th><th className="p-3">Feedback</th></tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} className="border-b border-[var(--color-border)]">
                  <td className="p-3 text-[#4b5563]">{r.course}</td>
                  <td className="p-3 text-[var(--color-text-on-light)]">{r.lesson}</td>
                  <td className="p-3 text-[#6b7280]">{r.type}</td>
                  <td className="p-3 text-[var(--color-text-on-light)]">{r.result}</td>
                  <td className="p-3 text-[#4b5563]">{r.feedback || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardShell>
  )
}
