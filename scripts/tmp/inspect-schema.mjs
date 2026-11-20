import { createClient } from '@libsql/client'
const c = createClient({ url: 'file:local.db' })
for (const t of ['courses', 'books', 'blog_posts']) {
  const idx = await c.execute(`SELECT name, sql FROM sqlite_master WHERE type = 'index' AND tbl_name = '${t}'`)
  console.log(t, 'indexes:', JSON.stringify(idx.rows))
  const cols = await c.execute(`PRAGMA table_info(${t})`)
  console.log(t, 'cols:', cols.rows.map((r) => `${r.name}:${r.type}${r.notnull ? ':NN' : ''}${r.pk ? ':PK' : ''}`).join(', '))
}
await c.close()
