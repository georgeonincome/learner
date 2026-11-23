import { chromium } from '@playwright/test'
const base = process.env.BASE || 'http://127.0.0.1:3001'
const b = await chromium.launch({ headless: true })
const p = await b.newPage({ viewport: { width: 1366, height: 900 } })
await p.goto(base + '/', { waitUntil: 'domcontentloaded', timeout: 120000 })
await p.waitForTimeout(1000)
await p.locator('button[aria-label^="Cart,"]').first().click()
await p.waitForTimeout(500)
await p.screenshot({ path: '/tmp/opencode/cart-drawer.png' })
console.log('saved cart drawer')
await b.close()
