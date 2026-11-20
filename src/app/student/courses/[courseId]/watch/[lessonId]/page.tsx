import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { getCurrentUserId } from '@/lib/session'
import { getCourse, getCurriculum, parseJson, type LessonRow } from '@/lib/content'
import { listProgress } from '@/lib/learning'
import { hasEntityAccess } from '@/lib/access'
import { LessonPlayer, type LessonContent } from '@/components/learning/LessonPlayer'
import { WatchSidebar } from '@/components/learning/WatchSidebar'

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

  let lockedReason: string | null = null
  if (!access.allowed) {
    lockedReason = 'This lesson is part of a paid course. Enrol to unlock it.'
  } else if (lesson.prerequisite_lesson_id && !completedIds.has(String(lesson.prerequisite_lesson_id))) {
    lockedReason = 'Complete the prerequisite lesson to unlock this one.'
  } else if (course.progressive_mode && index > 0 && !completedIds.has(allIds[index - 1] ?? '')) {
    lockedReason = 'Complete the previous lesson to unlock this one.'
  }

  const content = parseJson<LessonContent>(lesson.content, {})
  const prev = index > 0 ? flat[index - 1] : null
  const next = index < flat.length - 1 ? flat[index + 1] : null
  const watchBase = `/student/courses/${course.id}`

  return (
    <div className="min-h-screen bg-white text-[#212529]">
      {/* Top menu — reference _criClmMnu: 56px, #00192a, fixed */}
      <header className="fixed left-0 top-0 z-30 flex h-[56px] w-full items-center justify-between bg-[#00192a] px-[25px]">
        <div className="flex items-center gap-3">
          <Link href="/" aria-label="Home" className="text-white no-underline">
            <span className="block h-[33px] w-[170px] rounded bg-white/10 text-center text-xs font-semibold leading-[33px]">SavvyPro</span>
          </Link>
          <span className="hidden max-w-[500px] truncate text-sm font-medium text-white md:block">
            {course.title}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span
            role="progressbar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Course progress"
            className="relative block h-[35px] w-[35px] rounded-full bg-white/10"
          >
            <span
              aria-hidden
              className="absolute inset-0 rounded-full bg-[#6662ff]"
              style={{ clipPath: `inset(0 ${100 - percent}% 0 0)` }}
            />
            <span className="absolute inset-[3px] rounded-full bg-[#00192a] text-center text-[10px] font-semibold leading-[29px] text-white">
              {percent}
            </span>
          </span>
          <Link
            href={`/dashboard/course/${course.id}`}
            aria-label="Close reader"
            className="flex h-8 w-8 items-center justify-center rounded-full text-white hover:text-[#c7c7c7]"
          >
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </Link>
        </div>
      </header>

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
      />

      {/* Content — reference _criClm_content: margin-left 400px, white, pb 74px, mt 72px */}
      <main className="ml-0 mt-[72px] min-h-[calc(100vh-72px)] bg-white pb-[74px] lg:ml-[400px]">
        <div className="mx-auto max-w-[1000px] px-4 py-8">
          <nav className="mb-4 flex items-center gap-2 text-xs text-[#5b6475]" aria-label="Breadcrumb">
            <Link href="/dashboard" className="no-underline text-[#5b6475] hover:text-[#6662ff]">Dashboard</Link>
            <span>/</span>
            <Link href={`/dashboard/course/${course.id}`} className="no-underline text-[#5b6475] hover:text-[#6662ff]">
              {course.title}
            </Link>
            <span>/</span>
            <span className="font-medium text-[#212529]">{lesson.title}</span>
          </nav>

          <h1 className="mb-3 border-b border-[#d4d4d4] pb-2 text-xl font-semibold text-[#212529]">{lesson.title}</h1>

          <LessonPlayer
            lessonId={String(lesson.id)}
            title={lesson.title}
            lessonType={lesson.lesson_type}
            content={content}
            fallbackText={chapterContent || undefined}
            durationSec={lesson.duration_sec}
            completed={!!own?.completed}
            lastPositionSec={own?.last_position_sec ?? 0}
            courseTitle={course.title}
            courseId={course.id}
            nextHref={next ? `${watchBase}/watch/${next.lesson.id}` : undefined}
            prevHref={prev ? `${watchBase}/watch/${prev.lesson.id}` : undefined}
            percent={percent}
            lockedReason={lockedReason}
          />
        </div>
      </main>
    </div>
  )
}
