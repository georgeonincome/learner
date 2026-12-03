import { chromium } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const OUT = 'scripts/tmp/cap834/live'
const b = await chromium.connectOverCDP('http://172.17.32.1:9222')
const ctx = b.contexts()[0]
const p = ctx.pages().find((pg) => pg.url().includes('savvypro.org')) || await ctx.newPage()
await p.bringToFront()
const ORIGIN = 'https://www.savvypro.org'

async function safeEval(fn, arg, tries = 3) {
  for (let t = 0; t < tries; t++) {
    try { return await p.evaluate(fn, arg) } catch (e) { await p.waitForTimeout(1200) }
  }
  return null
}

async function extractLessons(courseId, enrollmentId, name) {
  const dir = path.join(OUT, name + '-lessons')
  const outFile = path.join(dir, 'lessons.json')
  if (fs.existsSync(outFile)) { console.log('skip (done)', name); return }
  fs.mkdirSync(dir, { recursive: true })
  await p.goto(`${ORIGIN}/student/courses/${courseId}/watch?enrollment_id=${enrollmentId}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {})
  await p.waitForTimeout(4000)
  const lessonCount = await safeEval(() => document.querySelectorAll('.course_watch_lesson').length) || 0
  const lessons = []
  for (let i = 0; i < lessonCount; i++) {
    const label = await safeEval((idx) => {
      const els = document.querySelectorAll('.course_watch_lesson')
      const el = els[idx]; if (!el) return null
      const nm = el.querySelector('.course_watch_lesson_name')?.innerText?.trim() || `lesson-${idx}`
      el.click(); return nm
    }, i)
    await p.waitForTimeout(1600)
    const content = await safeEval(() => {
      const right = document.querySelector('.course-watch-content-right')
      const title = document.querySelector('._course_player_content_header_title')?.innerText?.trim() || ''
      return { title, text: right ? right.innerText : '' }
    })
    lessons.push({ index: i, label, title: content?.title || '', text: content?.text || '' })
    console.log(`  [${i + 1}/${lessonCount}] ${name} :: ${label}`)
  }
  fs.writeFileSync(outFile, JSON.stringify(lessons, null, 1))
  console.log(`saved ${name}-lessons (${lessons.length})`)
}

const remaining = [
  ['4871', '3842945', 'bundle-watch-4871'],
  ['4881', '3842944', 'bundle-watch-4881'],
  ['4882', '3842943', 'bundle-watch-4882'],
  ['4886', '3842947', 'bundle-watch-4886'],
  ['4888', '3842946', 'bundle-watch-4888'],
  ['15481', '1232862', 'watch-15481'],
  ['49800', '3978091', 'watch-49800'],
]
for (const [cid, eid, name] of remaining) await extractLessons(cid, eid, name)
await b.close()
console.log('DONE remaining')