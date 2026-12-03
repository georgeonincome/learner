import { chromium } from '@playwright/test'
import fs from 'node:fs'
const URL='https://savvypro.ezycourse.com/community/savvypro-starter-chatgroup-834/'
const OUT='scripts/tmp/cap834'
const b = await chromium.launch({ executablePath:'/usr/bin/chromium-browser', args:['--no-sandbox','--disable-gpu'] })
const ctx = await b.newContext({ userAgent:'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36', viewport:{width:1280,height:900} })
const p = await ctx.newPage()
let status=0
try {
  const r = await p.goto(URL,{waitUntil:'domcontentloaded', timeout:60000})
  status = r?.status()||0
  await p.waitForTimeout(4000)
  const html = await p.content()
  fs.writeFileSync(OUT+'/rendered.html', html)
  // stylesheets
  const cssLinks = await p.evaluate(()=>[...document.querySelectorAll('link[rel=stylesheet]')].map(l=>l.href))
  fs.writeFileSync(OUT+'/css-links.json', JSON.stringify(cssLinks,null,1))
  // inline styles
  const inline = await p.evaluate(()=>[...document.querySelectorAll('style')].map(s=>s.textContent).join('\n'))
  fs.writeFileSync(OUT+'/inline.css', inline)
  // script srcs
  const scripts = await p.evaluate(()=>[...document.querySelectorAll('script[src]')].map(s=>s.src))
  fs.writeFileSync(OUT+'/script-srcs.json', JSON.stringify(scripts,null,1))
  await p.screenshot({path:OUT+'/834.png', fullPage:true})
  console.log('STATUS',status,'html',html.length,'cssLinks',cssLinks.length,'scripts',scripts.length)
} catch(e){ console.log('ERR',status,e.message.slice(0,120)) }
await b.close()
