import { createClient } from '@libsql/client'
const c = createClient({ url: 'file:local.db' })
const rows = (await c.execute('SELECT id, slug, title FROM books')).rows
console.log('books:', rows.length)
for (const r of rows) console.log(r.id, '|', r.slug, '|', r.title)
await c.close()
