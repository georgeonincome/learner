import { chromium } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const ROUTES = [
  ['home', '/'],
  ['savvypro-home', '/savvypro-home'],
  ['savvypro-main', '/savvypro-main'],
  ['books', '/books'],
  ['choose-your-path', '/choose-your-path'],
  ['content-creation-school', '/content-creation-school'],
  ['business-solutions', '/business-solutions'],
  ['ceo-digital-strategy', '/ceo-digital-strategy'],
  ['contact-us', '/contact-us'],
  ['signin', '/signin'],
  ['login', '/login'],
  ['books-stripe-payment', '/books-stripe-payment'],
  ['user', '/user'],
  ['dashboard', '/dashboard'],
  ['cart', '/cart'],
]
const OUT = path.resolve(process.cwd(), '..', '.current-shots')
fs.mkdirSync(OUT, { recursive: true })
const base = process.env.BASE || 'http://127.0.0.1:3000'
const browser = await chromium.launch({ headless: true })
for (const [name, route] of ROUTES) {
  const page = await browser.newPage({ viewport: { width: 1366, height: 900 }, deviceScaleFactor: 1 })
  try {
    await page.goto(base + route, { waitUntil: 'domcontentloaded', timeout: 60000 })
    await page.waitForTimeout(1200)
    await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage: true })
    const title = await page.title()
    const h1 = await page.locator('h1').first().textContent().catch(() => null)
    console.log(`${name.padEnd(26)} ok  title="${title.slice(0, 50)}" h1="${(h1 || '').trim().slice(0, 60)}"`)
  } catch (e) {
    console.log(`${name.padEnd(26)} ERR ${e.message.slice(0, 80)}`)
  }
  await page.close()
}
await browser.close()
console.log('saved to', OUT)
