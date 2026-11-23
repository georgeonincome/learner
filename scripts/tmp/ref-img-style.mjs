import fs from 'node:fs'
import path from 'node:path'
import { chromium } from '@playwright/test'

const ROOT = process.cwd()
const REF = path.resolve(ROOT, '..', '_reference', 'site', 'www.savvypro.org', 'books.html')
const CSS = path.resolve(ROOT, '..', '_reference', 'site', 'cdn.ezycourse.net', '_next', 'static', 'css')
const css = fs.readdirSync(CSS).filter((f) => f.endsWith('.css')).map((f) => fs.readFileSync(path.join(CSS, f), 'utf8')).join('\n')
const html = fs.readFileSync(REF, 'utf8').replace(/<link[^>]+rel="stylesheet"[^>]*>/gi, '').replace(/<script[\s\S]*?<\/script>/gi, '')

const browser = await chromium.launch()
for (const width of [1440, 375]) {
  const page = await browser.newPage({ viewport: { width, height: 900 } })
  await page.setContent(`<style>${css}</style>${html}`, { waitUntil: 'domcontentloaded' })
  await page.waitForTimeout(2500)
  const out = await page.evaluate(() => {
    const img = [...document.querySelectorAll('img')].find((i) => (i.getAttribute('src') || '').includes('cmuov1nph'))
    if (!img) return null
    const cs = getComputedStyle(img)
    const r = img.getBoundingClientRect()
    const col = img.closest('div[class*="col-"]')
    const cr = col ? col.getBoundingClientRect() : null
    return {
      img: { w: Math.round(r.width), h: Math.round(r.height), nw: img.naturalWidth, nh: img.naturalHeight },
      css: { width: cs.width, height: cs.height, objectFit: cs.objectFit, aspectRatio: cs.aspectRatio, maxHeight: cs.maxHeight, display: cs.display },
      col: cr ? { w: Math.round(cr.width), h: Math.round(cr.height) } : null,
    }
  })
  console.log(width, JSON.stringify(out))
  await page.close()
}
await browser.close()
