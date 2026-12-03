'use client'

import { useState } from 'react'
import { WatchSidebar, type WatchChapter } from './WatchSidebar'
import { AccessCountdown, DownloadBox, ReaderBottomBar } from './ReaderChrome'
import { CopyLinkButton } from './CopyLinkButton'
import { LessonPlayer, type LessonContent } from './LessonPlayer'

export interface WatchLayoutProps {
  courseId: number
  courseTitle: string
  chapters: WatchChapter[]
  activeLessonId: number
  completedIds: string[]
  percent: number
  lessonId: string
  lessonTitle: string
  lessonType: string
  content: LessonContent
  fallbackText?: string
  durationSec: number
  completed: boolean
  lastPositionSec: number
  nextHref?: string
  prevHref?: string
  lockedReason?: string | null
  countdown?: { startsAt: string; days: number } | null
  download?: { href: string; label: string } | null
}

/**
 * Client shell for the course-watch reader. Owns the desktop sidebar collapse
 * state so the sidebar, content and bottom bar stay in sync (the close button
 * collapses the left sidebar; the content expands to full width).
 */
export function WatchLayout(props: WatchLayoutProps) {
  const [collapsed, setCollapsed] = useState(false)
  const {
    courseId, courseTitle, chapters, activeLessonId, completedIds, percent,
    lessonId, lessonTitle, lessonType, content, fallbackText, durationSec,
    completed, lastPositionSec, nextHref, prevHref, lockedReason, countdown, download,
  } = props

  return (
    <div className="course_watch_page h-[calc(100dvh-var(--course-watch-topbar-height))] overflow-hidden bg-white text-[var(--color-text-on-light)]">
      <div className="flex h-full">
        <WatchSidebar
          chapters={chapters}
          activeLessonId={activeLessonId}
          completedIds={new Set(completedIds)}
          percent={percent}
          courseId={courseId}
          basePath="/student/courses"
          collapsed={collapsed}
          onClose={() => setCollapsed(true)}
          onOpen={() => setCollapsed(false)}
        />

        <main
          aria-label="Course watch content right"
          className="course-watch-content-right relative flex-1 overflow-y-auto bg-bg pb-[7.5rem]"
        >
          <div className="flex justify-end">
            <div className="pr-[20px] pt-[10px]">
              <CopyLinkButton />
            </div>
          </div>
          <div className="mx-auto max-w-[980px] select-none px-[22px]">
            {countdown ? (
              <AccessCountdown startsAt={countdown.startsAt} days={countdown.days} />
            ) : null}
            {download ? (
              <DownloadBox href={download.href} label={download.label} />
            ) : null}
            <LessonPlayer
              lessonId={lessonId}
              title={lessonTitle}
              lessonType={lessonType}
              content={content}
              fallbackText={fallbackText}
              durationSec={durationSec}
              completed={completed}
              lastPositionSec={lastPositionSec}
              courseTitle={courseTitle}
              courseId={courseId}
              nextHref={nextHref}
              prevHref={prevHref}
              percent={percent}
              lockedReason={lockedReason}
              readerMode
            />
          </div>
        </main>
      </div>

      <ReaderBottomBar
        lessonId={lessonId}
        courseId={courseId}
        title={courseTitle}
        nextHref={nextHref}
        completed={completed}
        showCurriculumToggle={!collapsed}
        sidebarCollapsed={collapsed}
      />
    </div>
  )
}