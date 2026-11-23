import { chromium } from '@playwright/test'

const BASE = process.env.OUR_BASE || 'http://127.0.0.1:3000'
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
await page.goto(BASE + '/books', { waitUntil: 'domcontentloaded', timeout: 60000 })
// scroll through to trigger lazy images
for (let y = 0; y < 6000; y += 600) {
  await page.evaluate((v) => window.scrollTo(0, v), y)
  await page.waitForTimeout(250)
}
await page.evaluate(() => window.scrollTo(0, 0))
await page.waitForTimeout(2500)
const out = await page.evaluate(() => {
  const imgs = [...document.querySelectorAll('img')].map((i) => {
    const r = i.getBoundingClientRect()
    return { src: (i.getAttribute('src') || '').slice(-38), nw: i.naturalWidth, w: Math.round(r.width), h: Math.round(r.height), y: Math.round(r.y + window.scrollY) }
  })
  const cards = [...document.querySelectorAll('a')].filter((a) => /Read Online Free|Listen Online Free/.test(a.textContent || '')).map((a) => {
    const col = a.closest('div[class*="col-"]') || a.parentElement
    const r = (col || a).getBoundingClientRect()
    return { x: Math.round(r.x), y: Math.round(r.y + window.scrollY), w: Math.round(r.width), h: Math.round(r.height) }
  })
  return { imgs, cards }
})
console.log('imgs:', out.imgs.length)
for (const i of out.imgs) console.log(' ', i.nw, i.w + 'x' + i.h, 'y=' + i.y, i.src)
console.log('cards:', out.cards.length)
for (const c of out.cards.slice(0, 6)) console.log(' ', c.x, c.y, c.w + 'x' + c.h)
await browser.close()
