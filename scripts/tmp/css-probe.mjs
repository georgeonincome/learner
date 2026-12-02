import { chromium } from '@playwright/test'
const BASE = process.env.OUR_BASE || 'http://127.0.0.1:3000'
const browser = await chromium.launch({ headless:true, executablePath:'/usr/bin/chromium-browser', args:['--no-sandbox','--disable-gpu'] })
const page = await browser.newPage({ viewport:{width:1280,height:900} })
await page.goto(BASE+'/', { waitUntil:'domcontentloaded', timeout:60000 })
await page.waitForTimeout(400)
const d = await page.evaluate(()=>{
  const img=document.querySelector('header img')
  const row=document.querySelector('header .flex.h-\\[75px\\]') || document.querySelector('header div div')
  const cs=getComputedStyle(img)
  return { img:{h:cs.height,maxH:cs.maxHeight,w:cs.width,maxW:cs.maxWidth, position:cs.position},
    rowH: row?getComputedStyle(row).height:null, rowCls: row?row.className:null }
})
console.log(JSON.stringify(d,null,2))
await browser.close()