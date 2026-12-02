import { chromium } from '@playwright/test'
const BASE = process.env.OUR_BASE || 'http://127.0.0.1:3000'
const browser = await chromium.launch({ headless:true, executablePath:'/usr/bin/chromium-browser', args:['--no-sandbox','--disable-gpu'] })
const page = await browser.newPage({ viewport:{width:1280,height:900} })
await page.goto(BASE+'/', { waitUntil:'domcontentloaded', timeout:60000 })
await page.waitForTimeout(400)
const d = await page.evaluate(()=>{
  const hdr=document.querySelector('header')
  const walk=(el,depth)=>{ if(depth>4)return null; return {tag:el.tagName.toLowerCase(), cls:(el.className||'').toString().slice(0,70), h:Math.round(el.getBoundingClientRect().height), children:[...el.children].map(c=>walk(c,depth+1)).filter(Boolean)} }
  return walk(hdr,0)
})
console.log(JSON.stringify(d,null,2))
await browser.close()