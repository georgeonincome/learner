import fs from 'node:fs'
import path from 'node:path'
const ROOT = process.cwd()
const idx = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/content/pages/_index.json'), 'utf8'))
const slugs = new Set(idx.map((i) => i.slug))

// collect slug= props from app routes
const hits = []
const walk = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name)
    if (e.isDirectory()) { walk(full); continue }
    if (e.name !== 'page.tsx') continue
    const txt = fs.readFileSync(full, 'utf8')
    const m = txt.match(/slug="([^"]+)"/) ?? txt.match(/slug=\{`([^`$]*)\}`\}/)
    const rel = path.relative(path.join(ROOT, 'src/app'), path.dirname(full)).replace(/\\/g, '/')
    hits.push({ route: rel === '.' ? '/' : `/${rel}`, slug: m ? m[1] : null, hasSpec: m ? slugs.has(m[1]) : false })
  }
}
walk(path.join(ROOT, 'src/app'))
const withSlug = hits.filter((h) => h.slug)
console.log('routes with literal slug:', withSlug.length, 'of', hits.length)
console.log('with matching page spec:', withSlug.filter((h) => h.hasSpec).length)
console.log('\nroute -> slug (spec?)')
for (const h of withSlug.slice(0, 60)) console.log(`${h.hasSpec ? 'YES ' : 'no  '} ${h.route}  ->  ${h.slug}`)
console.log('\npage specs with no route:')
const routed = new Set(withSlug.map((h) => h.slug))
for (const s of idx) if (!routed.has(s.slug)) console.log('  ', s.slug)
