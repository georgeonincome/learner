import { chromium } from '@playwright/test'
const BASE = process.env.OUR_BASE || 'http://127.0.0.1:3000'
const browser = await chromium.launch({ headless:true, executablePath:'/usr/bin/chromium-browser', args:['--no-sandbox','--disable-gpu'] })
const page = await browser.newPage({ viewport:{width:1280,height:900} })
await page.goto(BASE+'/', { waitUntil:'domcontentloaded', timeout:60000 })
await page.waitForTimeout(400)
const d = await page.evaluate(()=>{
  const hdrs=[...document.querySelectorAll('header')].map(h=>({cls:(h.className||'').toString().slice(0,80), h:Math.round(h.getBoundingClientRect().height), top:Math.round(h.getBoundingClientRect().top)}))
  return { hdrs, bodyH: document.body.scrollHeight }
})
console.log(JSON.stringify(d,null,2))
await browser.close()