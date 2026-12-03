import { chromium } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const OUT = 'scripts/tmp/cap834/live'
fs.mkdirSync(OUT, { recursive: true })

const b = await chromium.connectOverCDP('http://172.17.32.1:9222')
const ctx = b.contexts()[0]
const existing = ctx.pages()
const p = existing.find((pg) => pg.url().includes('savvypro.org')) || await ctx.newPage()

async function capture(url, name) {
  const dir = path.join(OUT, name)
  fs.mkdirSync(dir, { recursive: true })
  const apiResponses = []
  const onResp = async (resp) => {
    try {
      const u = resp.url()
      const ct = resp.headers()['content-type'] || ''
      if (u.includes('/api/') && (ct.includes('json') || ct.includes('text'))) {
        const body = await resp.text().catch(() => '')
        apiResponses.push({ url: u, status: resp.status(), method: resp.request().method(), ct, body })
      }
    } catch {}
  }
  p.on('response', onResp)
  let status = 0
  try {
    const r = await p.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch((e) => { console.log('  goto warn', e.message.slice(0, 50)); return null })
    status = r?.status() || 0
  } catch (e) { console.log('  nav err', e.message.slice(0, 60)) }
  await p.waitForTimeout(3000)
  p.off('response', onResp)

  const html = await p.content()
  fs.writeFileSync(path.join(dir, 'rendered.html'), html)
  const inlineCss = await p.evaluate(() => [...document.querySelectorAll('style')].map((s) => s.textContent).join('\n'))
  fs.writeFileSync(path.join(dir, 'inline.css'), inlineCss)
  const cssLinks = await p.evaluate(() => [...document.querySelectorAll('link[rel=stylesheet]')].map((l) => l.href))
  fs.writeFileSync(path.join(dir, 'css-links.json'), JSON.stringify(cssLinks, null, 1))
  const scripts = await p.evaluate(() => [...document.querySelectorAll('script[src]')].map((s) => s.src))
  fs.writeFileSync(path.join(dir, 'script-srcs.json'), JSON.stringify(scripts, null, 1))
  fs.writeFileSync(path.join(dir, 'api.json'), JSON.stringify(apiResponses, null, 1))
  const title = await p.title()
  console.log(`[${status}] ${name.padEnd(26)} html=${String(html.length).padStart(7)} css=${cssLinks.length} js=${scripts.length} api=${apiResponses.length}  "${title}"`)
}

const targets = [
  ['https://www.savvypro.org/student/dashboard/profile', 'dash-profile'],
  ['https://www.savvypro.org/student/dashboard/memberships', 'dash-memberships'],
  ['https://www.savvypro.org/student/dashboard/courses', 'dash-courses'],
  ['https://www.savvypro.org/student/dashboard/certificates', 'dash-certificates'],
  ['https://www.savvypro.org/community/834/', 'community-834-alt'],
]

for (const [url, name] of targets) await capture(url, name)

// discover course-player links from the courses page
const courseLinks = await p.evaluate(() => {
  const s = new Set()
  document.querySelectorAll('a[href]').forEach((a) => { if (a.href.startsWith(location.origin) && /course|player|learn|watch|reader|lesson/i.test(a.href)) s.add(a.href) })
  return [...s]
})
fs.writeFileSync(path.join(OUT, 'course-links.json'), JSON.stringify(courseLinks, null, 1))
console.log('course/player links found:', courseLinks.length)
for (const l of courseLinks.slice(0, 30)) console.log('  ', l)

await b.close()