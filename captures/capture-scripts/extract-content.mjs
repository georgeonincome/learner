import { chromium } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const OUT = 'scripts/tmp/cap834/live'
const b = await chromium.connectOverCDP('http://172.17.32.1:9222')
const ctx = b.contexts()[0]
const p = ctx.pages().find((pg) => pg.url().includes('savvypro.org')) || await ctx.newPage()
await p.bringToFront()
const ORIGIN = 'https://www.savvypro.org'

// Extract every lesson's reader text by clicking each lesson in the sidebar.
async function extractLessons(courseId, enrollmentId, name) {
  const url = `${ORIGIN}/student/courses/${courseId}/watch?enrollment_id=${enrollmentId}`
  await p.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {})
  await p.waitForTimeout(3500)
  const dir = path.join(OUT, name + '-lessons'); fs.mkdirSync(dir, { recursive: true })

  // enumerate lesson buttons
  const lessonCount = await p.evaluate(() => document.querySelectorAll('.course_watch_lesson').length)
  const lessons = []
  for (let i = 0; i < lessonCount; i++) {
    // click the i-th lesson
    const label = await p.evaluate((idx) => {
      const els = document.querySelectorAll('.course_watch_lesson')
      const el = els[idx]
      if (!el) return null
      const nm = el.querySelector('.course_watch_lesson_name')?.innerText?.trim() || `lesson-${idx}`
      el.click()
      return nm
    }, i)
    await p.waitForTimeout(1800)
    // capture the reader content (course-watch-content-right)
    const content = await p.evaluate(() => {
      const right = document.querySelector('.course-watch-content-right')
      const title = document.querySelector('._course_player_content_header_title')?.innerText?.trim() || ''
      // grab text but drop the fixed buttons
      let txt = right ? right.innerText : ''
      return { title, text: txt }
    })
    lessons.push({ index: i, label, title: content.title, text: content.text })
    console.log(`  [${i + 1}/${lessonCount}] ${name} :: ${label}`)
  }
  fs.writeFileSync(path.join(dir, 'lessons.json'), JSON.stringify(lessons, null, 1))
  console.log(`saved ${name}-lessons/lessons.json (${lessons.length} lessons)`)
}

// All courses: main 5 + bundle 7
const courses = [
  ['15481', '1232862', 'watch-15481'],
  ['49800', '3978091', 'watch-49800'],
  ['49802', '3845289', 'watch-49802'],
  ['49794', '3842975', 'watch-49794'],
  ['3140', '3842942', 'bundle-watch-3140'],
  ['4870', '3842948', 'bundle-watch-4870'],
  ['4871', '3842945', 'bundle-watch-4871'],
  ['4881', '3842944', 'bundle-watch-4881'],
  ['4882', '3842943', 'bundle-watch-4882'],
  ['4886', '3842947', 'bundle-watch-4886'],
  ['4888', '3842946', 'bundle-watch-4888'],
]
for (const [cid, eid, name] of courses) await extractLessons(cid, eid, name)
await b.close()
console.log('ALL LESSON CONTENT EXTRACTED')