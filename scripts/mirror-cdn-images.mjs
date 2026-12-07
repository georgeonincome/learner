/**
 * Mirror external image URLs used by the app into public/media/cdn as WebP,
 * then rewrite their references to local paths. Keeps a reversible map.
 *
 *   node scripts/mirror-cdn-images.mjs [--dry-run]
 *
 * Uses curl (Node fetch is blocked in some environments) and Pillow for
 * downscaling. Failures are reported and left untouched for SmartImage to
 * handle with a branded fallback.
 */
import fs from 'node:fs'
import path from 'node:path'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { createHash } from 'node:crypto'

const exec = promisify(execFile)
const dry = process.argv.includes('--dry-run')
const retry = process.argv.includes('--retry')
const root = process.cwd()
const imageHosts = /(^|\.)(b-cdn\.net|ezycourse\.net|unsplash\.com|ibb\.co|fbcdn\.net|cloudinary\.com)$/i
const imageExt = /\.(png|jpe?g|webp|gif|svg|avif)(\?|$)/i

const files = []
const walk = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.next', '.git', 'public', 'captures', 'scripts'].includes(e.name)) continue
    const p = path.join(dir, e.name)
    if (e.isDirectory()) walk(p)
    else if (/\.(tsx?|css|json)$/.test(e.name)) files.push(p)
  }
}
walk(path.join(root, 'src'))

const urls = new Set()
const existingMapPath = path.join(root, 'src/content/cdn-image-map.json')
const existingMap = fs.existsSync(existingMapPath) ? JSON.parse(fs.readFileSync(existingMapPath, 'utf8')) : {}
if (retry) {
  const failuresPath = path.join(root, 'scripts/tmp/cdn-failures.json')
  if (!fs.existsSync(failuresPath)) throw new Error('No failure list to retry')
  for (const f of JSON.parse(fs.readFileSync(failuresPath, 'utf8'))) urls.add(f.url)
} else {
  for (const f of files) {
    const text = fs.readFileSync(f, 'utf8')
    for (const m of text.matchAll(/https?:\/\/[^\s'"`)},]+/g)) {
      const url = m[0]
      try {
        const u = new URL(url)
        if (imageHosts.test(u.hostname) && imageExt.test(u.pathname) && !existingMap[url]) urls.add(url)
      } catch { /* ignore malformed */ }
    }
  }
}
console.log(`Found ${urls.size} distinct image URLs in ${files.length} source files`)
if (dry) process.exit(0)

const destDir = path.join(root, 'public/media/cdn')
fs.mkdirSync(destDir, { recursive: true })
const tmpDir = path.join(root, 'scripts/tmp/cdn-download')
fs.mkdirSync(tmpDir, { recursive: true })

const map = { ...existingMap }
const failures = []
const all = [...urls]
const hash = (u) => createHash('sha1').update(u).digest('hex').slice(0, 12)

const batchSize = retry ? 5 : 10
for (let i = 0; i < all.length; i += batchSize) {
  const batch = all.slice(i, i + batchSize)
  await Promise.all(batch.map(async (url) => {
    const id = hash(url)
    const ext = (new URL(url).pathname.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '')
    const raw = path.join(tmpDir, `${id}.${ext}`)
    const out = path.join(destDir, `${id}.webp`)
    if (!fs.existsSync(out)) {
      try {
        await exec('curl', ['-sSL', '--fail', '--max-time', retry ? '75' : '35', '--retry', '3', '--retry-delay', '2', '-o', raw, url])
        if (ext === 'svg') {
          fs.copyFileSync(raw, path.join(destDir, `${id}.svg`))
          map[url] = `/media/cdn/${id}.svg`
        } else {
          await exec('python3', ['-c',
            `from PIL import Image; import sys; im=Image.open(sys.argv[1]).convert('RGB'); im.thumbnail((1400,1400)); im.save(sys.argv[2],'WEBP',quality=82,method=5)`,
            raw, out])
          map[url] = `/media/cdn/${id}.webp`
        }
      } catch (e) {
        failures.push({ url, error: String(e.message || e).slice(0, 160) })
      }
    } else {
      map[url] = `/media/cdn/${id}.webp`
    }
  }))
  process.stdout.write(`\rDownloaded ${Math.min(i + 10, all.length)}/${all.length}`)
}
console.log('')

// Rewrite references, longest first to avoid partial overlaps.
let replaced = 0
for (const f of files) {
  let text = fs.readFileSync(f, 'utf8')
  const before = text
  for (const url of Object.keys(map).sort((a, b) => b.length - a.length)) {
    if (text.includes(url)) { text = text.split(url).join(map[url]); replaced++ }
  }
  if (text !== before) fs.writeFileSync(f, text)
}

fs.writeFileSync(path.join(root, 'src/content/cdn-image-map.json'), JSON.stringify(map, null, 2))
console.log(`Mirrored ${Object.keys(map).length} images, rewrote ${replaced} file-references`)
if (failures.length) {
  fs.writeFileSync(path.join(root, 'scripts/tmp/cdn-failures.json'), JSON.stringify(failures, null, 2))
  console.log(`Failed ${failures.length} downloads (see scripts/tmp/cdn-failures.json)`)
}
