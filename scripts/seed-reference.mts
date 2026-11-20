/**
 * Load the reference SavvyPro content (courses, books, blog posts) into Turso.
 * Curriculum/lessons are left intact; only the product/post copy and prices are
 * written. Run with the dev server stopped:
 *   TURSO_DATABASE_URL=file:local.db npx tsx scripts/seed-reference.mts
 */
import fs from 'node:fs'
import path from 'node:path'
import { createClient } from '@libsql/client'

const client = createClient({
  url: process.env.TURSO_DATABASE_URL || 'file:local.db',
  authToken: process.env.TURSO_AUTH_TOKEN,
})

const read = (p) => JSON.parse(fs.readFileSync(path.join(process.cwd(), 'src', 'content', p), 'utf8'))
const courses = read('courses.json').courses
const books = read('books.json').books
const posts = read('blog.json').posts

async function setPrice(entityType: string, entityId: number, currency: string, price: number, strikeThrough: number | null, priceType: string) {
  const update = await client.execute({
    sql: 'UPDATE prices SET currency=?, price=?, strike_through=?, price_type=?, is_default=1 WHERE entity_type=? AND entity_id=?',
    args: [currency, price, strikeThrough, priceType, entityType, entityId],
  })
  if (update.rowsAffected === 0) {
    await client.execute({
      sql: `INSERT INTO prices (id, entity_type, entity_id, currency, price, strike_through, price_type, is_default, tiers)
            VALUES ((SELECT COALESCE(MAX(id),0)+1 FROM prices), ?, ?, ?, ?, ?, ?, 1, '[]')`,
      args: [entityType, entityId, currency, price, strikeThrough, priceType],
    })
  }
}

for (const c of courses) {
  await client.execute({
    sql: `INSERT INTO courses (id, slug, title, category, description, short_description, status)
          VALUES (?, ?, ?, ?, ?, ?, 'published')
          ON CONFLICT(id) DO UPDATE SET slug=excluded.slug, title=excluded.title, category=excluded.category,
            description=excluded.description, short_description=excluded.short_description, status='published'`,
    args: [c.id, c.slug, c.title, c.category, c.description, c.short_description || c.description],
  })
  await setPrice('course', c.id, c.currency, c.price, c.strike_through_price ?? null, c.price_type || 'ONE_TIME')
}

for (const b of books) {
  await client.execute({
    sql: `INSERT INTO books (id, slug, title, author, category, description, format, preview_chapters, access, chapters, status)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'free', ?, 'published')
          ON CONFLICT(id) DO UPDATE SET slug=excluded.slug, title=excluded.title, author=excluded.author,
            category=excluded.category, description=excluded.description, format=excluded.format,
            preview_chapters=excluded.preview_chapters, chapters=excluded.chapters, status='published'`,
    args: [b.id, b.slug, b.title, b.author, b.category, b.description, b.format, b.preview_chapters, JSON.stringify(b.chapters)],
  })
  await setPrice('book', b.id, b.currency, 0, null, 'FREE')
}

for (const p of posts) {
  await client.execute({
    sql: `INSERT INTO blog_posts (slug, title, excerpt, body, author, status)
          VALUES (?, ?, ?, ?, ?, 'published')
          ON CONFLICT(slug) DO UPDATE SET title=excluded.title, excerpt=excluded.excerpt,
            body=excluded.body, author=excluded.author, status='published'`,
    args: [p.slug, p.title, p.excerpt, p.content || p.excerpt, p.author || 'SavvyPro'],
  })
}

console.log(`seeded reference content: ${courses.length} courses, ${books.length} books, ${posts.length} posts`)
await client.close()
