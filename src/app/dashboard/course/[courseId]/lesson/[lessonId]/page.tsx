import { redirect, notFound } from 'next/navigation'
import { getCourse } from '@/lib/content'

export const dynamic = 'force-dynamic'

/**
 * Legacy lesson URL — the canonical reader is the reference course-watch route
 * `/student/courses/:courseId/watch/:lessonId` (READER_ENGINE_SPECIFICATION.md).
 */
export default async function LegacyLessonRedirect({
  params,
}: {
  params: Promise<{ courseId: string; lessonId: string }>
}) {
  const { courseId, lessonId } = await params
  const course = await getCourse(courseId)
  if (!course) notFound()
  redirect(`/student/courses/${course.id}/watch/${lessonId}`)
}
