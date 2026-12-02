/**
 * Objective reference-vs-lena comparison using the SYSTEM chromium (snap),
 * since Playwright's bundled browser cannot be downloaded in this environment.
 *
 * For each template it loads the captured reference HTML + the captured CSS,
 * and the live lena route, then extracts:
 *   - section count + per-section bounding boxes (top/height/width)
 *   - computed typography for the first h1/h2/p
 *   - key element computed styles (header height, body bg/color/font)
 * and reports deltas. Brand colour/copy/image differences are expected; the
 * signal we care about is GEOMETRY + TYPE SCALE + STRUCTURE.
 *
 * Run: node scripts/tmp/visual-compare.mjs [--route=/x --ref=file.html]
 */
import fs from 'node:fs'
import path from 'node:path'
import { chromium } from '@playwright/test'

const ROOT = process.cwd()
const REF = path.resolve(ROOT, '..', '_reference', 'site', 'www.savvypro.org')
const CSS = path.resolve(ROOT, '..', '_reference', 'site', 'cdn.ezycourse.net', '_next', 'static', 'css')
const BASE = process.env.OUR_BASE || 'http://127.0.0.1:3000'
const CHROME = '/usr/bin/chromium-browser'
const WIDTHS = [390, 768, 1280, 1440]

const TEMPLATES = [
  { name: 'home', ref: 'index.html', route: '/' },
  { name: 'courses', ref: 'courses.html', route: '/courses' },
  { name: 'course-detail', ref: 'course-detail-content-creation-school-2026-49070.html', route: '/course-detail/content-creation-school-2026/49070' },
  { name: 'books', ref: 'books.html', route: '/books' },
  { name: 'blog', ref: 'blog.html', route: '/blog' },
  { name: 'login', ref: 'login.html', route: '/login' },
  { name: 'about-us', ref: 'about-us.html', route: '/about-us' },
  { name: 'contact-us', ref: 'contact-us.html', route: '/contact-us' },
  { name: 'testimonials', ref: 'testimonials.html', route: '/testimonials' },
]

// CLI filter
const argRoute = (process.argv.find((a) => a.startsWith('--route=')) || '').split('=')[1]
const onlyName = (process.argv.find((a) => a.startsWith('--name=')) || '').split('=')[1]
const templates = TEMPLATES.filter((t) => (!argRoute || t.route === argRoute) && (!onlyName || t.name === onlyName))

function htmlFor(refFile) {
  const direct = path.join(REF, refFile)
  if (fs.existsSync(direct)) return fs.readFileSync(direct, 'utf8')
  const slug = refFile.replace(/\.html$/, '')
  const match = fs.readdirSync(REF).find((f) => f.includes(slug) || slug.includes(f.replace(/\.html$/, '')))
  return match ? fs.readFileSync(path.join(REF, match), 'utf8') : null
}
function localCss() {
  if (!fs.existsSync(CSS)) return ''
  return fs.readdirSync(CSS).filter((f) => f.endsWith('.css')).map((f) => fs.readFileSync(path.join(CSS, f), 'utf8')).join('\n')
}

async function extract(page, isRef) {
  return page.evaluate((isRef) => {
    let root
    if (isRef) {
      let best = null, bestCount = 0
      for (const el of document.querySelectorAll('div, main, section')) {
        const count = [...el.children].filter((c) => /^[0-9a-f]{8}-[0-9a-f-]{20,}$/i.test(c.id || '')).length
        if (count > bestCount) { best = el; bestCount = count }
      }
      root = best
    } else {
      root = document.querySelector('main#__next-content') || document.querySelector('main')
    }
    if (!root) return { ok: false }
    const rootTop = root.getBoundingClientRect().top
    const sections = [...root.children]
      .filter((el) => el.tagName.toLowerCase() === 'section')
      .map((el) => {
        const r = el.getBoundingClientRect()
        return { top: Math.round(r.top - rootTop), height: Math.round(r.height), width: Math.round(r.width) }
      })
    const pick = (sel) => {
      const el = (isRef ? root : document)?.querySelector(sel) || document.querySelector(sel)
      if (!el) return null
      const cs = getComputedStyle(el)
      return { fontSize: Math.round(parseFloat(cs.fontSize)), fontWeight: cs.fontWeight, lineHeight: Math.round(parseFloat(cs.lineHeight)) || cs.lineHeight, color: cs.color }
    }
    const header = document.querySelector('header')
    const bodyCs = getComputedStyle(document.body)
    const totalHeight = Math.round(root.getBoundingClientRect().height)
    return {
      ok: true,
      sectionCount: sections.length,
      sections: sections.slice(0, 16),
      totalHeight,
      heroHeight: sections[0]?.height ?? null,
      h1: pick('h1'), h2: pick('h2'), p: pick('p'),
      headerHeight: header ? Math.round(header.getBoundingClientRect().height) : null,
      bodyBg: bodyCs.backgroundColor, bodyColor: bodyCs.color, bodyFont: bodyCs.fontFamily.split(',')[0].replace(/["']/g, ''),
    }
  }, isRef)
}

const results = []
const browser = await chromium.launch({ headless: true, executablePath: CHROME, args: ['--no-sandbox', '--disable-gpu'] })
const css = localCss()
for (const t of templates) {
  const refHtml = htmlFor(t.ref)
  for (const width of WIDTHS) {
    const row = { template: t.name, width, status: 'SKIP', notes: [] }
    const page = await browser.newPage({ viewport: { width, height: 900 } })
    try {
      if (refHtml) {
        const cleaned = refHtml.replace(/<link[^>]+rel="stylesheet"[^>]*>/gi, '').replace(/<script[\s\S]*?<\/script>/gi, '')
        await page.setContent(`<style>${css}</style>${cleaned}`, { waitUntil: 'domcontentloaded', timeout: 30000 })
        row.ref = await extract(page, true)
      } else row.notes.push('ref html missing')
    } catch (e) { row.notes.push(`ref err: ${e.message.slice(0, 60)}`) }
    try {
      await page.goto(BASE + t.route, { waitUntil: 'domcontentloaded', timeout: 60000 })
      await page.waitForTimeout(250)
      row.lena = await extract(page, false)
    } catch (e) { row.notes.push(`lena err: ${e.message.slice(0, 60)}`) }
    await page.close()

    if (row.ref?.ok && row.lena?.ok) {
      const rc = row.ref.sectionCount, lc = row.lena.sectionCount
      // Comparable fidelity signals across different DOM structures:
      //  - total content height (overall page length)
      //  - hero (first section) height
      //  - h1/h2 type scale
      const heightDelta = Math.abs(row.ref.totalHeight - row.lena.totalHeight)
      const heightPct = row.ref.totalHeight ? Math.round((heightDelta / row.ref.totalHeight) * 100) : 0
      const heroDelta = row.ref.heroHeight && row.lena.heroHeight ? Math.abs(row.ref.heroHeight - row.lena.heroHeight) : null
      const typeDelta = Math.max(
        row.ref.h1 && row.lena.h1 ? Math.abs(row.ref.h1.fontSize - row.lena.h1.fontSize) : 0,
        row.ref.h2 && row.lena.h2 ? Math.abs(row.ref.h2.fontSize - row.lena.h2.fontSize) : 0,
      )
      row.heightDelta = heightDelta; row.heightPct = heightPct; row.heroDelta = heroDelta; row.typeDelta = typeDelta
      // PASS = total height within 12% AND type scale within 3px. Structure
      // (section count) is informational — the reference is page-builder output.
      row.status = heightPct <= 12 && typeDelta <= 3 ? 'PASS' : 'FAIL'
      row.notes.push(`h ${row.ref.totalHeight}/${row.lena.totalHeight} (${heightPct}%)`)
      if (heroDelta != null) row.notes.push(`heroΔ ${heroDelta}px`)
      if (typeDelta > 3) row.notes.push(`typeΔ ${typeDelta}px (h1 ${row.ref.h1?.fontSize}/${row.lena.h1?.fontSize})`)
    } else row.status = 'FAIL'
    results.push(row)
  }
}
await browser.close()

const pad = (s, n) => String(s).padEnd(n)
console.log(`\n${pad('template', 14)}${pad('width', 6)}${pad('status', 6)}${pad('sec(r/l)', 10)}${pad('heightΔ%', 10)}${pad('heroΔ', 8)}${pad('typeΔ', 7)}notes`)
for (const r of results) {
  console.log(`${pad(r.template, 14)}${pad(r.width, 6)}${pad(r.status, 6)}${pad(`${r.ref?.sectionCount ?? '-'}/${r.lena?.sectionCount ?? '-'}`, 10)}${pad(r.heightPct != null ? r.heightPct + '%' : '-', 10)}${pad(r.heroDelta ?? '-', 8)}${pad(r.typeDelta ?? '-', 7)}${r.notes.join('; ')}`)
}
const pass = results.filter((r) => r.status === 'PASS').length
console.log(`\n${pass}/${results.length} PASS cells`)