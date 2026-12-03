import { chromium } from '@playwright/test'
import fs from 'node:fs'

const OUT = 'scripts/tmp/cap834/live'
fs.mkdirSync(OUT, { recursive: true })

const b = await chromium.connectOverCDP('http://172.17.32.1:9222')
const ctx = b.contexts()[0]
const pages = ctx.pages()
console.log('pages:', pages.map((p) => p.url()).join(' | '))

// find the community page
let p = pages.find((pg) => pg.url().includes('savvypro.org/community')) || pages.find((pg) => pg.url().includes('savvypro.org'))
if (!p) { p = await ctx.newPage() }

await p.bringToFront()
const probe = await p.evaluate(() => ({
  url: location.href,
  title: document.title,
  hasComposer: /Write something/i.test(document.body.innerText),
  hasGeorge: document.body.innerText.includes('George'),
  hasMembers: document.body.innerText.includes('Members'),
  hasChannels: document.body.innerText.includes('Channels'),
  len: document.body.innerText.length,
}))
console.log('PROBE', JSON.stringify(probe))
const html = await p.content()
fs.writeFileSync(OUT + '/community-member.html', html)
console.log('saved community-member.html', html.length, 'bytes')
await b.close()