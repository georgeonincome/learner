import { redirect } from 'next/navigation'
import { getCurrentUserId } from '@/lib/session'
import { listEnrollments, listProgress } from '@/lib/learning'
import { getCourse, getCurriculum } from '@/lib/content'
import { DashboardShell } from '../_components/DashboardShell'
import { CoursesGrid, type MyCourseCard } from '../_components/CoursesGrid'
import { courseRoadmap, courseStart } from '../_components/reference-images'

export const dynamic = 'force-dynamic'
export const metadata = { title: ' My Courses' }

/** My Courses — one card per enrolment with its real progress. */
export default async function MyCoursesPage() {
  const uid = await getCurrentUserId()
  if (!uid) redirect('/signin?callbackUrl=/dashboard/courses')

  const [enrollments, progress] = await Promise.all([listEnrollments(uid), listProgress(uid)])
  const doneIds = new Set(progress.filter((p) => p.completed === 1).map((p) => String(p.lesson_id)))

  const cards: MyCourseCard[] = []
  for (const enrollment of enrollments) {
    const course = await getCourse(enrollment.course_id)
    if (!course) continue
    const curriculum = await getCurriculum(course.id)
    const lessons = curriculum.flatMap((c) => c.lessons)
    const done = lessons.filter((l) => doneIds.has(String(l.id))).length
    const percent = lessons.length ? Math.round((done / lessons.length) * 100) : 0
    const firstIncomplete = lessons.find((l) => !doneIds.has(String(l.id))) ?? lessons[0]
    const roadmap = /roadmap|infoprenuer|infopreneur/i.test(course.title + ' ' + course.slug)
    cards.push({
      id: course.id,
      title: course.title,
      cover: roadmap ? courseRoadmap : courseStart,
      percent,
      watchHref: firstIncomplete
        ? `/student/courses/${course.id}/watch/${firstIncomplete.id}`
        : `/dashboard/course/${course.id}`,
    })
  }

  return (
    <DashboardShell active="Courses" contentClassName="p-7">
      <CoursesGrid cards={cards} />
    </DashboardShell>
  )
}
