import fs from 'node:fs'
import path from 'node:path'
const DIR = path.join(process.cwd(), 'src/content/pages')
const rare = new Set(['Link', 'FormBuilder', 'Accordion', 'CardList', 'AllBlogs', 'Video', 'Countdown', 'List', 'Tab', 'Html', 'Box', 'AllProducts', 'AllProductsV2', 'AppointmentBooking', 'Signup1', 'Signin1', 'DefaultCheckoutPage'])
const seen = {}
const files = fs.readdirSync(DIR).filter((f) => f.endsWith('.json') && f !== '_index.json')
for (const f of files) {
  const p = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'))
  for (const n of Object.values(p.nodes ?? {})) {
    if (rare.has(n.type) && !seen[n.type]) seen[n.type] = { file: f, node: n }
  }
}
for (const [t, v] of Object.entries(seen)) {
  console.log('=====', t, '(' + v.file + ')')
  console.log(JSON.stringify(v.node).slice(0, 900))
  console.log()
}
console.log('missing:', [...rare].filter((t) => !seen[t]).join(', '))
