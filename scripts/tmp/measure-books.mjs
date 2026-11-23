/** Measure the books page grid: reference capture vs clone. */
import fs from 'node:fs'
import path from 'node:path'
import { chromium } from '@playwright/test'

const ROOT = process.cwd()
const REF = path.resolve(ROOT, '..', '_reference', 'site', 'www.savvypro.org', 'books.html')
const CSS = path.resolve(ROOT, '..', '_reference', 'site', 'cdn.ezycourse.net', '_next', 'static', 'css')
const BASE = process.env.OUR_BASE || 'http://127.0.0.1:3000'
const WIDTH = Number(process.env.W || 1440)

const css = fs.readdirSync(CSS).filter((f) => f.endsWith('.css')).map((f) => fs.readFileSync(path.join(CSS, f), 'utf8')).join('\n')
const html = fs.readFileSync(REF, 'utf8').replace(/<link[^>]+rel="stylesheet"[^>]*>/gi, '').replace(/<script[\s\S]*?<\/script>/gi, '')

const browser = await chromium.launch({ headless: true })

async function measure(page) {
  return page.evaluate(() => {
    const btns = [...document.querySelectorAll('a')].filter((a) => /Read Online Free|Listen Online Free/.test(a.textContent || ''))
    const cards = btns.map((a) => {
      const col = a.closest('div[class*="col-"]') || a.parentElement?.parentElement
      const r = (col || a).getBoundingClientRect()
      return { text: (a.textContent || '').trim(), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }
    })
    const imgs = [...document.querySelectorAll('img')].map((i) => {
      const r = i.getBoundingClientRect()
      return { src: (i.getAttribute('src') || '').slice(-40), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }
    }).filter((i) => i.w > 0)
    const rows = [...document.querySelectorAll('.row')].map((r) => { const b = r.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) } })
    return { cards, imgs, rows }
  })
}

const p1 = await browser.newPage({ viewport: { width: WIDTH, height: 900 } })
await p1.setContent(`<style>${css}</style>${html}`, { waitUntil: 'domcontentloaded' })
await p1.waitForTimeout(400)
const ref = await measure(p1)
await p1.close()

const p2 = await browser.newPage({ viewport: { width: WIDTH, height: 900 } })
await p2.goto(BASE + '/books', { waitUntil: 'domcontentloaded', timeout: 60000 })
await p2.waitForTimeout(600)
const clone = await measure(p2)
await p2.close()
await browser.close()

console.log('REFERENCE cards:', ref.cards.length, 'imgs:', ref.imgs.length, 'rows:', ref.rows.length)
console.log(ref.cards.slice(0, 8))
console.log('ref imgs:', ref.imgs.slice(0, 6))
console.log('ref rows:', ref.rows.slice(0, 6))
console.log()
console.log('CLONE cards:', clone.cards.length, 'imgs:', clone.imgs.length, 'rows:', clone.rows.length)
console.log(clone.cards.slice(0, 8))
console.log('clone imgs:', clone.imgs.slice(0, 6))
console.log('clone rows:', clone.rows.slice(0, 6))
