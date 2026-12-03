/**
 * import-captured-courses.mts — load the 11 real captured courses (134 lessons)
 * from scripts/tmp/cap834/dataset/courses.json into the local DB, preserving the
 * live course IDs so /student/courses/:id/watch routes match the reference.
 *
 * Text lessons are stored as HTML paragraphs (the reader renders content.html).
 * Video/audio lessons keep their label as the title with no media (faithful to
 * the capture, which only exposed the text bodies).
 */
import fs from 'node:fs'
import path from 'node:path'
import { query, insert, getClient } from '../src/lib/turso'

const exec = async (sql: string, args: (string | number)[] = []) => { await query(sql, args) }

const DATA = path.resolve('scripts/tmp/cap834/dataset/courses.json')
const dataset = JSON.parse(fs.readFileSync(DATA, 'utf8')) as Record<string, {
  title: string
  type: string
  bundle?: number
  locked?: boolean
  lessons: { index: number; label: string; title: string; text: string; locked: boolean }[]
}>

function esc(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}
/** Convert captured plain-text lesson body into simple HTML paragraphs. */
function textToHtml(text: string): string {
  const clean = text
    .replace(/\n{3,}/g, '\n\n')
    .replace(/Mark Incomplete\s*$/i, '')
    .replace(/Hide Bar\s*$/i, '')
    .trim()
  if (!clean) return ''
  return clean
    .split(/\n{2,}/)
    .map((para) => `<p>${esc(para).replace(/\n/g, '<br>')}</p>`)
    .join('\n')
}

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'course'
}

async function upsertCourse(id: number, meta: typeof dataset[string]) {
  const slug = `${slugify(meta.title)}-${id}`
  const existing = await query('SELECT id FROM courses WHERE id = ?', [String(id)]).catch(() => [])
  if (existing.length) {
    await exec('UPDATE courses SET title = ?, slug = ?, course_type = ?, status = ? WHERE id = ?',
      [meta.title, slug, meta.bundle ? 'SINGLE' : 'SINGLE', 'published', String(id)])
  } else {
    await exec(
      `INSERT INTO courses (id, slug, title, category, short_description, course_type, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [String(id), slug, meta.title, meta.type === 'ebook' ? 'Ebooks' : meta.type === 'audiobook' ? 'Audiobooks' : 'Courses',
        meta.title, 'SINGLE', 'published'],
    )
  }
}

async function main() {
  let totalLessons = 0
  for (const [idStr, meta] of Object.entries(dataset)) {
    const id = Number(idStr)
    await upsertCourse(id, meta)
    // Remove prior chapters/lessons for this course (idempotent re-import).
    await exec('DELETE FROM lessons WHERE course_id = ?', [String(id)])
    await exec('DELETE FROM chapters WHERE course_id = ?', [String(id)])

    // One chapter per course, holding all lessons in captured order.
    const chapterTitle = meta.title
    const chapterRes = await query<{ id: number }>('SELECT id FROM chapters WHERE course_id = ? LIMIT 1', [String(id)]).catch(() => [])
    let chapterId: number
    if (chapterRes[0]?.id) {
      chapterId = chapterRes[0].id
      await exec('UPDATE chapters SET title = ?, position = 0 WHERE id = ?', [chapterTitle, String(chapterId)])
    } else {
      const newId = await insert('INSERT INTO chapters (course_id, position, title, content) VALUES (?, 0, ?, ?)',
        [String(id), chapterTitle, ''])
      chapterId = Number(newId)
    }

    for (const l of meta.lessons) {
      const isText = !/\.mp4$/i.test(l.label) && l.text && !l.locked
      const lessonType = l.locked ? 'text' : isText ? 'text' : /audio/i.test(meta.type) ? 'audio' : 'video'
      const content = isText ? JSON.stringify({ html: textToHtml(l.text) }) : '{}'
      const title = (l.title && l.title !== l.label) ? l.title : l.label
      await exec(
        `INSERT INTO lessons (chapter_id, course_id, position, title, lesson_type, is_free, content)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [String(chapterId), String(id), String(l.index), title, lessonType, l.locked ? 1 : 0, content],
      )
      totalLessons++
    }
    console.log(`imported course ${id} "${meta.title.slice(0, 40)}" — ${meta.lessons.length} lessons`)
  }
  console.log(`\nDONE: ${Object.keys(dataset).length} courses, ${totalLessons} lessons`)
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1) })