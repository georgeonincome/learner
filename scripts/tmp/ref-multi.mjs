import path from 'node:path'
import fs from 'node:fs'
import { chromium } from '@playwright/test'
const ROOT = process.cwd()
const REF = path.resolve(ROOT, '..', '_reference', 'site', 'www.savvypro.org')
const CSS = path.resolve(ROOT, '..', '_reference', 'site', 'cdn.ezycourse.net', '_next', 'static', 'css')
const css = fs.readdirSync(CSS).filter(f=>f.endsWith('.css')).map(f=>fs.readFileSync(path.join(CSS,f),'utf8')).join('\n')
const files = process.argv.slice(2)
const browser = await chromium.launch({ headless:true, executablePath:'/usr/bin/chromium-browser', args:['--no-sandbox','--disable-gpu'] })
for (const file of files) {
  const p = path.join(REF,file)
  if(!fs.existsSync(p)){console.log('missing',file);continue}
  const html = fs.readFileSync(p,'utf8').replace(/<link[^>]+rel="stylesheet"[^>]*>/gi,'').replace(/<script[\s\S]*?<\/script>/gi,'')
  const page = await browser.newPage({ viewport:{width:1280,height:900} })
  await page.setContent(`<style>${css}</style>${html}`, { waitUntil:'domcontentloaded', timeout:30000 })
  const d = await page.evaluate(()=>{
    let best=null,bc=0
    for(const el of document.querySelectorAll('div,main,section')){const c=[...el.children].filter(x=>/^[0-9a-f]{8}-[0-9a-f-]{20,}$/i.test(x.id||'')).length;if(c>bc){best=el;bc=c}}
    const root=best||document.body
    const hdr=document.querySelector('header')
    const g=(sel)=>{const el=root.querySelector(sel)||document.querySelector(sel);if(!el)return null;const cs=getComputedStyle(el);return {fs:Math.round(parseFloat(cs.fontSize)),fw:cs.fontWeight}}
    return {total:Math.round(root.getBoundingClientRect().height), nSec:[...root.children].filter(e=>e.tagName.toLowerCase()==='section').length, headerH:hdr?Math.round(hdr.getBoundingClientRect().height):null, h1:g('h1'),h2:g('h2')}
  })
  console.log(file, JSON.stringify(d))
  await page.close()
}
await browser.close()