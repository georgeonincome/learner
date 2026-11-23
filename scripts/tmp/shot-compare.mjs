/**
 * Capture reference (captured HTML + captured CSS) and clone screenshots side by side.
 * Usage: node scripts/tmp/shot-compare.mjs [width]
 */
import fs from 'node:fs'
import path from 'node:path'
import { chromium } from '@playwright/test'

const ROOT = process.cwd()
const REF = path.resolve(ROOT, '..', '_reference', 'site', 'www.savvypro.org')
const CSS = path.resolve(ROOT, '..', '_reference', 'site', 'cdn.ezycourse.net', '_next', 'static', 'css')
const OUT = path.resolve(ROOT, '..', '.shots')
const BASE = process.env.OUR_BASE || 'http://127.0.0.1:3000'
const WIDTH = Number(process.env.W || 1440)

const PAGES = [
  ['home', 'index.html', '/'],
  ['courses', 'courses.html', '/courses'],
  ['books', 'books.html', '/books'],
  ['blog', 'blog.html', '/blog'],
  ['about-us', 'about-us.html', '/about-us'],
  ['contact-us', 'contact-us.html', '/contact-us'],
  ['testimonials', 'testimonials.html', '/testimonials'],
  ['login', 'login.html', '/login'],
  ['signup', 'signup.html', '/signup'],
]

fs.mkdirSync(OUT, { recursive: true })
const css = fs.readdirSync(CSS).filter((f) => f.endsWith('.css')).map((f) => fs.readFileSync(path.join(CSS, f), 'utf8')).join('\n')

const browser = await chromium.launch({ headless: true })
const summary = []
for (const [name, refFile, route] of PAGES) {
  const refPath = path.join(REF, refFile)
  const row = { name, route, ref: null, clone: null }
  if (fs.existsSync(refPath)) {
    let html = fs.readFileSync(refPath, 'utf8')
    html = html.replace(/<link[^>]+rel="stylesheet"[^>]*>/gi, '').replace(/<script[\s\S]*?<\/script>/gi, '')
    const page = await browser.newPage({ viewport: { width: WIDTH, height: 900 } })
    try {
      await page.setContent(`<style>${css}</style>${html}`, { waitUntil: 'domcontentloaded', timeout: 30000 })
      await page.waitForTimeout(400)
      const p = path.join(OUT, `${name}-ref.png`)
      await page.screenshot({ path: p, fullPage: true })
      row.ref = p
    } catch (e) { row.refErr = e.message.slice(0, 100) }
    await page.close()
  } else row.refErr = 'no ref file'
  const page = await browser.newPage({ viewport: { width: WIDTH, height: 900 } })
  try {
    await page.goto(BASE + route, { waitUntil: 'domcontentloaded', timeout: 60000 })
    await page.waitForTimeout(500)
    const p = path.join(OUT, `${name}-clone.png`)
    await page.screenshot({ path: p, fullPage: true })
    row.clone = p
  } catch (e) { row.cloneErr = e.message.slice(0, 100) }
  await page.close()
  summary.push(row)
  console.log(`${name}: ref=${row.ref ? 'ok' : row.refErr} clone=${row.clone ? 'ok' : row.cloneErr}`)
}
await browser.close()
fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify(summary, null, 2))
console.log('shots in', OUT)
