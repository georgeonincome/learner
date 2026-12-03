import { chromium } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const OUT = 'scripts/tmp/cap834/live'
fs.mkdirSync(OUT, { recursive: true })
const b = await chromium.connectOverCDP('http://172.17.32.1:9222')
const ctx = b.contexts()[0]
const p = ctx.pages().find((pg) => pg.url().includes('savvypro.org')) || await ctx.newPage()

async function capPage(url, name) {
  const dir = path.join(OUT, name); fs.mkdirSync(dir, { recursive: true })
  const api = []
  const onResp = async (resp) => { try { const u = resp.url(); const ct = resp.headers()['content-type'] || ''; if (u.includes('/api/') && (ct.includes('json') || ct.includes('text'))) api.push({ url: u, status: resp.status(), method: resp.request().method(), body: await resp.text().catch(() => '') }) } catch {} }
  p.on('response', onResp)
  let status = 0
  try { const r = await p.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch((e) => { console.log('  warn', e.message.slice(0, 40)); return null }); status = r?.status() || 0 } catch (e) { console.log('  err', e.message.slice(0, 50)) }
  await p.waitForTimeout(3500)
  p.off('response', onResp)
  const html = await p.content(); fs.writeFileSync(path.join(dir, 'rendered.html'), html)
  fs.writeFileSync(path.join(dir, 'inline.css'), await p.evaluate(() => [...document.querySelectorAll('style')].map((s) => s.textContent).join('\n')))
  const css = await p.evaluate(() => [...document.querySelectorAll('link[rel=stylesheet]')].map((l) => l.href)); fs.writeFileSync(path.join(dir, 'css-links.json'), JSON.stringify(css, null, 1))
  const js = await p.evaluate(() => [...document.querySelectorAll('script[src]')].map((s) => s.src)); fs.writeFileSync(path.join(dir, 'script-srcs.json'), JSON.stringify(js, null, 1))
  fs.writeFileSync(path.join(dir, 'api.json'), JSON.stringify(api, null, 1))
  console.log(`[${status}] ${name.padEnd(20)} html=${String(html.length).padStart(7)} api=${api.length} "${await p.title()}"`)
  return dir
}

// 1. Go to watch page, click first text lesson to open reader
await p.goto('https://www.savvypro.org/student/courses/15481/watch?enrollment_id=1232862', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {})
await p.waitForTimeout(3000)
// try to find + click a lesson item
const clicked = await p.evaluate(() => {
  const els = [...document.querySelectorAll('a,li,div,button')]
  const t = els.find((e) => /Welcome/.test(e.innerText) && e.innerText.length < 40)
  if (t) { t.click(); return t.innerText.slice(0, 40) }
  return null
})
console.log('clicked lesson:', clicked)
await p.waitForTimeout(3500)
let dir = path.join(OUT, 'reader-lesson'); fs.mkdirSync(dir, { recursive: true })
const api = []
const html = await p.content(); fs.writeFileSync(path.join(dir, 'rendered.html'), html)
fs.writeFileSync(path.join(dir, 'inline.css'), await p.evaluate(() => [...document.querySelectorAll('style')].map((s) => s.textContent).join('\n')))
const css = await p.evaluate(() => [...document.querySelectorAll('link[rel=stylesheet]')].map((l) => l.href)); fs.writeFileSync(path.join(dir, 'css-links.json'), JSON.stringify(css, null, 1))
console.log(`reader-lesson html=${html.length} url=${p.url()}`)

// 2. Public marketing pages (authenticated)
for (const [u, n] of [
  ['https://www.savvypro.org/', 'home'],
  ['https://www.savvypro.org/books', 'books'],
  ['https://www.savvypro.org/learn-digital-skills-now', 'learn-digital'],
  ['https://www.savvypro.org/learning-with-a-coach/', 'private-lessons'],
  ['https://www.savvypro.org/business-solutions', 'cmo-services'],
  ['https://www.savvypro.org/contact-us', 'contact'],
]) await capPage(u, n)

await b.close()