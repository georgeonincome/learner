import { chromium } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

// Capture the remaining FREE, text-based products' lesson text from the live
// reference site, via the user's real (logged-in) browser over CDP.
//
// Prereq: the user launched their browser with --remote-debugging-port=9222 on
// the host (reachable at 172.17.32.1:9222) and is logged into savvypro.org.
//
// Usage: node captures/capture-scripts/capture-text-products.mjs [cdpHost]

const CDP = process.argv[2] || process.env.CDP || 'http://172.17.32.1:9222'
const ORIGIN = 'https://www.savvypro.org'
const OUT = path.resolve('captures/text-capture')
fs.mkdirSync(OUT, { recursive: true })

// Union of course ids behind the 29 free text-based products (books map to
// course ids too). Each is a free ebook/audiobook/text course.
const TARGETS = [
  15481, 49791, 49792, 49793, 49794, 49796, 49797, 49798, 49799, 49800,
  49801, 49863, 49864, 49865, 49866, 49867, 49868, 49870, 49906, 49908,
  50150, 50151,
]

const b = await chromium.connectOverCDP(CDP)
const ctx = b.contexts()[0]
const p = ctx.pages().find((pg) => pg.url().includes('savvypro.org')) || await ctx.newPage()
await p.bringToFront()

// 1) Current enrollments (course_id -> enrollment_id) via same-origin API.
async function getEnrollments() {
  const map = {}
  let page = 1
  for (;;) {
    const res = await p.evaluate(async (pg) => {
      const r = await fetch(`/api/student/course/getAllCourseList?page=${pg}&per_page=50`, { headers: { Accept: 'application/json' } })
      return { status: r.status, body: await r.text() }
    }, page)
    if (res.status !== 200) { console.log('enroll list status', res.status, res.body.slice(0, 120)); break }
    const d = JSON.parse(res.body)
    for (const it of d.data || []) map[it.id] = it.enrollment_id
    if (!d.meta || d.meta.current_page >= d.meta.last_page) break
    page++
  }
  return map
}

// 2) Extract every lesson's reader text for one enrolled course.
async function extractCourse(courseId, enrollmentId) {
  const name = `watch-${courseId}`
  const dir = path.join(OUT, name)
  fs.mkdirSync(dir, { recursive: true })
  await p.goto(`${ORIGIN}/student/courses/${courseId}/watch?enrollment_id=${enrollmentId}`, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {})
  await p.waitForTimeout(3500)
  const lessonCount = await p.evaluate(() => document.querySelectorAll('.course_watch_lesson').length)
  const lessons = []
  for (let i = 0; i < lessonCount; i++) {
    const label = await p.evaluate((idx) => {
      const els = document.querySelectorAll('.course_watch_lesson')
      const el = els[idx]
      if (!el) return null
      const nm = el.querySelector('.course_watch_lesson_name')?.innerText?.trim() || `lesson-${idx}`
      el.click()
      return nm
    }, i)
    await p.waitForTimeout(1700)
    const content = await p.evaluate(() => {
      const right = document.querySelector('.course-watch-content-right')
      const title = document.querySelector('._course_player_content_header_title')?.innerText?.trim() || ''
      return { title, text: right ? right.innerText : '' }
    })
    lessons.push({ index: i, label, title: content.title, text: content.text })
  }
  fs.writeFileSync(path.join(dir, 'lessons.json'), JSON.stringify(lessons, null, 1))
  return { courseId, enrollmentId, lessonCount, lessons }
}

const enrollments = await getEnrollments()
console.log('enrolled courses:', Object.keys(enrollments).join(', '))

const results = []
const needsEnrollment = []
for (const id of TARGETS) {
  if (enrollments[id]) {
    console.log(`capturing ${id} (enrollment ${enrollments[id]}) …`)
    const r = await extractCourse(id, enrollments[id])
    results.push(r)
    console.log(`  -> ${r.lessonCount} lessons`)
  } else {
    needsEnrollment.push(id)
    console.log(`  ${id}: NOT enrolled (free) — needs enrollment`)
  }
}

fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify({ results, needsEnrollment }, null, 1))
console.log('\nDONE. captured', results.length, 'courses; needs enrollment:', needsEnrollment.join(', '))
await b.close()