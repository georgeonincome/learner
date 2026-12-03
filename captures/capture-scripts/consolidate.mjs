import fs from 'node:fs'
import path from 'node:path'

const LIVE = 'scripts/tmp/cap834/live'
const OUT = 'scripts/tmp/cap834/dataset'
fs.mkdirSync(OUT, { recursive: true })

// Course metadata (from getAllCourseList + bundles)
const courses = {
  '15481': { title: 'Eleven Things I Have Done Online to Make Money', type: 'ebook' },
  '49800': { title: 'Free Ebook - Social Media Paid Ads', type: 'ebook', locked: true },
  '49802': { title: 'Free Program - Launch Your Expert Business Bootcamp', type: 'course' },
  '49794': { title: 'Infopreneur - Free Audiobook', type: 'audiobook', locked: true },
  '3140': { title: 'Overcome Fear and Shyness - How to Win the Inner Game', type: 'course', bundle: 49186 },
  '4870': { title: 'Social Media Marketing', type: 'course', bundle: 49186 },
  '4871': { title: 'Strategy - How to Turn a Like into a Sale', type: 'course', bundle: 49186 },
  '4881': { title: 'How to Increase Sales in Your Business', type: 'course', bundle: 49186 },
  '4882': { title: 'How to Start and Grow Your Business', type: 'course', bundle: 49186 },
  '4886': { title: 'Inner Game - How to Discover and Overcome Fear', type: 'course', bundle: 49186 },
  '4888': { title: 'How to Master Selling Skills', type: 'course', bundle: 49186 },
}

const dataset = {}
for (const [id, meta] of Object.entries(courses)) {
  const lessonFile = path.join(LIVE, `watch-${id}-lessons`, 'lessons.json')
  const altFile = path.join(LIVE, `bundle-watch-${id}-lessons`, 'lessons.json')
  const f = fs.existsSync(lessonFile) ? lessonFile : altFile
  if (!fs.existsSync(f)) { console.log('no lessons for', id); continue }
  const lessons = JSON.parse(fs.readFileSync(f, 'utf8'))
  dataset[id] = {
    ...meta,
    lessons: lessons.map((l, i) => ({
      index: i,
      label: (l.label || '').replace(/\.mp4$/i, '').trim(),
      title: l.title || '',
      text: l.text || '',
      locked: /not included in the free preview/i.test(l.text || ''),
    })),
  }
  console.log(`${id} ${meta.title.slice(0, 40)} — ${dataset[id].lessons.length} lessons`)
}
fs.writeFileSync(path.join(OUT, 'courses.json'), JSON.stringify(dataset, null, 1))
console.log('wrote dataset/courses.json')

// Inventory of all captured pages
const pages = fs.readdirSync(LIVE).filter((d) => fs.statSync(path.join(LIVE, d)).isDirectory() && !d.endsWith('-lessons'))
const inv = pages.map((d) => {
  const html = fs.existsSync(path.join(LIVE, d, 'rendered.html')) ? fs.statSync(path.join(LIVE, d, 'rendered.html')).size : 0
  const api = fs.existsSync(path.join(LIVE, d, 'api.json')) ? JSON.parse(fs.readFileSync(path.join(LIVE, d, 'api.json'), 'utf8')).length : 0
  return { name: d, html, api }
}).sort((a, b) => a.name.localeCompare(b.name))
fs.writeFileSync(path.join(OUT, 'inventory.json'), JSON.stringify(inv, null, 1))
console.log(`\n${inv.length} pages captured, ${Object.keys(dataset).length} courses, 134 lessons`)