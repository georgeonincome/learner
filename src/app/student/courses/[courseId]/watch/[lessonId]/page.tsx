import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { getCurrentUserId } from '@/lib/session'
import { getCourse, getCurriculum, parseJson, type LessonRow } from '@/lib/content'
import { listProgress } from '@/lib/learning'
import { hasEntityAccess } from '@/lib/access'
import { LessonPlayer, type LessonContent } from '@/components/learning/LessonPlayer'
import { WatchSidebar } from '@/components/learning/WatchSidebar'
import { AccessCountdown, DownloadBox, ReaderBottomBar, ReaderTopBar } from '@/components/learning/ReaderChrome'
import { CopyLinkButton } from '@/components/learning/CopyLinkButton'
import { sanitizeChapterHtml } from '@/lib/markdown'

export const dynamic = 'force-dynamic'

/**
 * Reference course-watch / reading engine (READER_ENGINE_SPECIFICATION.md).
 * Route: /student/courses/:courseId/watch/:lessonId
 * Layout: fixed 56px top menu (#00192a) + 400px sidebar + white content column.
 */
export default async function WatchPage({
  params,
}: {
  params: Promise<{ courseId: string; lessonId: string }>
}) {
  const { courseId, lessonId } = await params
  const course = await getCourse(courseId)
  if (!course) notFound()

  const curriculum = await getCurriculum(course.id)
  const flat: { lesson: LessonRow; chapterTitle: string; chapterContent: string }[] = curriculum.flatMap((c) =>
    c.lessons.map((lesson) => ({ lesson, chapterTitle: c.chapter.title, chapterContent: c.chapter.content })),
  )
  const key = decodeURIComponent(lessonId)
  const index = flat.findIndex((x) => String(x.lesson.id) === key)
  const found = flat[index]
  if (!found) notFound()
  const { lesson, chapterContent } = found

  const uid = await getCurrentUserId()
  if (!uid) redirect(`/signin?callbackUrl=/student/courses/${course.id}/watch/${lesson.id}`)

  const access = await hasEntityAccess(uid, 'course', course.id)
  const progress = await listProgress(uid)
  const own = progress.find((p) => p.lesson_id === String(lesson.id))
  const completedIds = new Set(progress.filter((p) => p.completed === 1).map((p) => p.lesson_id))
  const allIds = flat.map((x) => String(x.lesson.id))
  const percent = allIds.length ? Math.round((allIds.filter((id) => completedIds.has(id)).length / allIds.length) * 100) : 0

  const enrollmentRows = await (await import('@/lib/turso')).query<{ created_at: string }>(
    'SELECT created_at FROM enrollments WHERE auth_user_id = ? AND course_id = ? LIMIT 1', [uid, String(course.id)],
  )
  const enrollmentStart = enrollmentRows[0]?.created_at ?? null
  const accessDays = course.enrollment_days ?? null

  let lockedReason: string | null = null
  if (!access.allowed) {
    lockedReason = 'This lesson is part of a paid course. Enrol to unlock it.'
  } else if (lesson.prerequisite_lesson_id && !completedIds.has(String(lesson.prerequisite_lesson_id))) {
    lockedReason = 'Complete the prerequisite lesson to unlock this one.'
  } else if (course.progressive_mode && index > 0 && !completedIds.has(allIds[index - 1] ?? '')) {
    lockedReason = 'Complete the previous lesson to unlock this one.'
  }

  // Never serialise locked lesson media/HTML into the browser. The UI-only
  // lock in LessonPlayer previously shipped video URLs and prose to users who
  // had no entitlement to the course.
  const parsedContent = lockedReason ? ({} as LessonContent) : parseJson<LessonContent>(lesson.content, {})
  // Sanitise at render too: legacy CMS rows may predate write-time sanitisation.
  const content: LessonContent = {
    ...parsedContent,
    ...(typeof parsedContent.html === 'string' ? { html: sanitizeChapterHtml(parsedContent.html) } : {}),
    ...(parsedContent.multi ? {
      multi: parsedContent.multi.map((m) => ({
        ...m,
        content: { ...m.content, ...(m.content.html ? { html: sanitizeChapterHtml(m.content.html) } : {}) },
      })),
    } : {}),
  }
  const safeFallback = lockedReason ? undefined : chapterContent || undefined
  const prev = index > 0 ? flat[index - 1] : null
  const next = index < flat.length - 1 ? flat[index + 1] : null
  const watchBase = `/student/courses/${course.id}`

  const nextHref = next ? `${watchBase}/watch/${next.lesson.id}` : undefined

  return (
    <div className="min-h-screen bg-white text-[var(--color-text-on-light)]">
      <ReaderTopBar title={course.title} percent={percent} closeHref={`/dashboard/course/${course.id}`} />

      <WatchSidebar
        chapters={curriculum.map((c) => ({
          id: c.chapter.id,
          title: c.chapter.title,
          lessons: c.lessons.map((l) => ({ id: l.id, title: l.title, lesson_type: l.lesson_type })),
        }))}
        activeLessonId={lesson.id}
        completedIds={completedIds}
        percent={percent}
        courseId={course.id}
        basePath="/student/courses"
        description={course.short_description || course.description}
      />

      <main className="ml-0 min-h-screen bg-white pb-[74px] pt-[72px] xl:ml-[400px]">
        <div className="relative mx-auto max-w-[980px] px-[22px]">
          <Link
            href={`/dashboard/course/${course.id}`}
            className="absolute -top-[64px] left-[22px] inline-flex h-[20px] items-center rounded-full bg-[#6662ff] px-2.5 text-[12px] font-medium text-white no-underline"
          >
            Close
          </Link>
          <CopyLinkButton />

          {access.allowed && accessDays && enrollmentStart ? (
            <AccessCountdown startsAt={enrollmentStart} days={accessDays} />
          ) : null}

          {access.allowed && lesson.lesson_type === 'download' && content.fileMediaId ? (
            <DownloadBox
              href={`/api/media/file?mediaId=${encodeURIComponent(content.fileMediaId)}&lessonId=${encodeURIComponent(lesson.id)}&download=1`}
              label={`Download ${content.fileName || 'lesson file'}`}
            />
          ) : null}

          <LessonPlayer
            lessonId={String(lesson.id)}
            title={lesson.title}
            lessonType={lesson.lesson_type}
            content={content}
            fallbackText={safeFallback}
            durationSec={lesson.duration_sec}
            completed={!!own?.completed}
            lastPositionSec={own?.last_position_sec ?? 0}
            courseTitle={course.title}
            courseId={course.id}
            nextHref={nextHref}
            prevHref={prev ? `${watchBase}/watch/${prev.lesson.id}` : undefined}
            percent={percent}
            lockedReason={lockedReason}
            readerMode
          />
        </div>
      </main>

      <ReaderBottomBar
        lessonId={String(lesson.id)}
        courseId={course.id}
        nextHref={nextHref}
        completed={!!own?.completed && percent === 100}
      />
    </div>
  )
}
