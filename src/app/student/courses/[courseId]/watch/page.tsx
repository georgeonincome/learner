import { redirect, notFound } from 'next/navigation'
import { getCourse, getCurriculum } from '@/lib/content'

export const dynamic = 'force-dynamic'

/** Watch shell — redirects to the first (or next uncompleted) lesson. */
export default async function WatchShell({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = await params
  const course = await getCourse(courseId)
  if (!course) notFound()
  const curriculum = await getCurriculum(course.id)
  const first = curriculum.flatMap((c) => c.lessons)[0]
  if (!first) notFound()
  redirect(`/student/courses/${course.id}/watch/${first.id}`)
}
