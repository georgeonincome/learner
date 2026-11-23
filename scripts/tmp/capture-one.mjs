import { chromium } from '@playwright/test'
const route = process.argv[2] || '/'
const out = process.argv[3] || '/tmp/opencode/shot.png'
const base = process.env.BASE || 'http://127.0.0.1:3001'
const b = await chromium.launch({ headless: true })
const p = await b.newPage({ viewport: { width: 1366, height: 900 }, deviceScaleFactor: 1 })
await p.goto(base + route, { waitUntil: 'domcontentloaded', timeout: 120000 })
await p.waitForTimeout(1500)
await p.screenshot({ path: out, fullPage: true })
console.log('saved', out, await p.title())
await b.close()
