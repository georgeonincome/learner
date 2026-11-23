import { chromium } from '@playwright/test'

const URL = process.env.IMG || 'https://ezycourse.b-cdn.net/1887/cmuov1nphb7tp01xw5p817zjz.png'
const browser = await chromium.launch()
const page = await browser.newPage()
const failures = []
page.on('requestfailed', (r) => failures.push(`${r.url().slice(-45)} :: ${r.failure()?.errorText}`))
page.on('response', (r) => { if (r.url().includes('b-cdn.net')) console.log('response', r.status(), r.url().slice(-45)) })
await page.setContent(`<img id="x" src="${URL}" style="width:100px">`)
await page.waitForTimeout(5000)
const r = await page.evaluate(() => {
  const i = document.getElementById('x')
  return { nw: i.naturalWidth, nh: i.naturalHeight, complete: i.complete, w: i.getBoundingClientRect().width, h: i.getBoundingClientRect().height }
})
console.log('direct img:', JSON.stringify(r))
console.log('failures:', failures.slice(0, 5))
await browser.close()
