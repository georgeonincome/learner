import { createClient } from '@libsql/client'
import fs from 'node:fs'
const c = createClient({ url: 'file:local.db' })
const db = (await c.execute('SELECT id, slug, title FROM courses')).rows
const json = JSON.parse(fs.readFileSync('src/content/courses.json', 'utf8')).courses
const dbMap = new Map(db.map((r) => [String(r.id), r]))
console.log('db courses:', db.length, 'json courses:', json.length)
for (const j of json) {
  const d = dbMap.get(String(j.id))
  if (!d) { console.log('MISSING in db:', j.id, j.slug); continue }
  if (d.slug !== j.slug) console.log('SLUG DIFF', j.id, 'db=' + d.slug, 'json=' + j.slug)
}
await c.close()
