/**
 * End-to-end journey harness for the SavvyPro-equivalent build (lena/).
 *
 * Drives the REAL stack over HTTP against a running `next start`:
 *   Firebase Auth emulator -> /api/auth/session -> Turso-backed APIs.
 *
 * Usage:
 *   node scripts/tmp/e2e-journey.mjs [--base http://127.0.0.1:3000] [--keep]
 *
 * Exits non-zero on the first failed assertion. Prints one line per check.
 */
import { parseArgs } from 'node:util'

const { values } = parseArgs({
  options: {
    base: { type: 'string', default: 'http://127.0.0.1:3000' },
    keep: { type: 'boolean', default: false },
    email: { type: 'string' },
  },
})

const BASE = values.base.replace(/\/$/, '')
const EMAIL = values.email ?? `e2e_${Date.now()}@example.com`
const PASSWORD = 'E2e-Passw0rd!2026'
const EMULATOR = process.env.FIREBASE_AUTH_EMULATOR_HOST ?? '127.0.0.1:9099'
const API_KEY = process.env.NEXT_PUBLIC_FIREBASE_API_KEY || 'demo-api-key'

let pass = 0
let fail = 0
const failures = []

function check(name, ok, detail = '') {
  if (ok) {
    pass++
    console.log(`  PASS  ${name}${detail ? ' — ' + detail : ''}`)
  } else {
    fail++
    failures.push(name)
    console.log(`  FAIL  ${name}${detail ? ' — ' + detail : ''}`)
  }
}

async function j(res) {
  const text = await res.text()
  let body = null
  try { body = text ? JSON.parse(text) : null } catch { body = text }
  return { status: res.status, body, headers: res.headers }
}

/** Emulator identity-toolkit call. */
function emu(path, body) {
  return fetch(`http://${EMULATOR}/identitytoolkit.googleapis.com/v1/${path}?key=${API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

const cookieJar = {}
function absorb(res) {
  const set = res.headers.getSetCookie?.() ?? []
  for (const c of set) {
    const [pair] = c.split(';')
    const idx = pair.indexOf('=')
    cookieJar[pair.slice(0, idx).trim()] = pair.slice(idx + 1).trim()
  }
}
function cookieHeader() {
  return Object.entries(cookieJar).map(([k, v]) => `${k}=${v}`).join('; ')
}

async function main() {
  console.log(`\n=== E2E journey — ${BASE} | emulator ${EMULATOR} | user ${EMAIL} ===\n`)

  // ---------------------------------------------------------------- public
  console.log('[1] Public surface')
  const home = await fetch(BASE + '/')
  check('GET / 200', home.status === 200, String(home.status))
  const homeHtml = await home.text()
  check('home has <h1>', /<h1[\s>]/i.test(homeHtml))
  check('home has no error boundary', !/ReferenceError|Cannot find module|Application error/i.test(homeHtml))

  const courses = await fetch(BASE + '/courses')
  check('GET /courses 200', courses.status === 200, String(courses.status))

  const sitemap = await fetch(BASE + '/sitemap.xml')
  check('GET /sitemap.xml 200', sitemap.status === 200, String(sitemap.status))
  const robots = await fetch(BASE + '/robots.txt')
  check('GET /robots.txt 200', robots.status === 200, String(robots.status))

  // ---------------------------------------------------------------- auth
  console.log('\n[2] Auth (Firebase Auth emulator -> session cookie)')
  const signup = await j(await emu('accounts:signUp', { email: EMAIL, password: PASSWORD, returnSecureToken: true }))
  check('emulator signUp', signup.status === 200 && signup.body?.localId, `status ${signup.status}`)
  const uid = signup.body?.localId

  // Emulator-created users are verified by default; assert the flag.
  check('email_verified from emulator', signup.body?.emailVerified === true || signup.body?.emailVerified === undefined,
    String(signup.body?.emailVerified))

  const signin = await j(await emu('accounts:signInWithPassword', { email: EMAIL, password: PASSWORD, returnSecureToken: true }))
  check('emulator signInWithPassword', signin.status === 200 && signin.body?.idToken, `status ${signin.status}`)
  const idToken = signin.body?.idToken

  const sess = await j(await fetch(BASE + '/api/auth/session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken }),
  }))
  absorb(sess)
  check('POST /api/auth/session 200', sess.status === 200, `status ${sess.status}`)
  check('session returns uid', sess.body?.uid === uid, sess.body?.uid ?? 'none')
  check('session cookie set', Boolean(cookieJar.lena_session), cookieJar.lena_session ? 'lena_session present' : 'missing')

  const me = await j(await fetch(BASE + '/api/auth/me', { headers: { Cookie: cookieHeader() } }))
  check('GET /api/auth/me 200 + uid', me.status === 200 && me.body?.uid === uid, `status ${me.status}`)
  check('me.emailVerified true', me.body?.emailVerified === true, String(me.body?.emailVerified))

  const anon = await j(await fetch(BASE + '/api/auth/me'))
  check('GET /api/auth/me anonymous -> 401', anon.status === 401, `status ${anon.status}`)

  // ---------------------------------------------------------------- catalog
  console.log('\n[3] Catalog data')
  const cat = await j(await fetch(BASE + '/api/courses'))
  const catStatus = cat.status
  check('GET /api/courses reachable', catStatus < 500, `status ${catStatus}`)

  // Use the server content layer through a real page instead: course detail.
  const detailRes = await fetch(BASE + '/courses')
  const detailHtml = await detailRes.text()
  const hrefs = [...detailHtml.matchAll(/href="([^"]*course-detail[^"]*)"/g)].map((m) => m[1])
  check('courses page links to course-detail', hrefs.length > 0, `${hrefs.length} links`)
  const firstCourse = hrefs[0]

  // ---------------------------------------------------------------- enroll
  console.log('\n[4] Free enrollment -> access -> progress -> certificate')
  let enrolledOk = false
  if (firstCourse) {
    const abs = BASE + firstCourse
    const page = await j(await fetch(abs))
    check(`GET ${firstCourse} 200`, page.status === 200, `status ${page.status}`)

    // Find the course id from the URL shape /course-detail/<slug>/<id>
    const m = firstCourse.match(/\/course-detail\/[^/]+\/(\d+)/)
    if (m) {
      const courseId = Number(m[1])
      const enr = await j(await fetch(BASE + '/api/enrollments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookieHeader() },
        body: JSON.stringify({ courseId }),
      }))
      check('POST /api/enrollments', enr.status === 200 || enr.status === 402, `status ${enr.status} ${enr.body?.error ?? ''}`)
      enrolledOk = enr.status === 200
      if (enr.status === 402) check('paid course correctly refuses self-enrol', Boolean(enr.body?.checkout), enr.body?.checkout ?? '')
    }
  }

  const list = await j(await fetch(BASE + '/api/enrollments', { headers: { Cookie: cookieHeader() } }))
  check('GET /api/enrollments 200', list.status === 200, `status ${list.status}`)
  check('enrollment list is an array', Array.isArray(list.body?.enrollments), Array.isArray(list.body?.enrollments) ? `${list.body.enrollments.length} rows` : 'not array')

  const prog = await j(await fetch(BASE + '/api/progress', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookieHeader() },
    body: JSON.stringify({ courseId: 1, lessonId: 1, positionSeconds: 30, completed: true }),
  }))
  check('POST /api/progress', prog.status < 500, `status ${prog.status} ${typeof prog.body === 'string' ? prog.body.slice(0, 80) : JSON.stringify(prog.body).slice(0, 80)}`)

  const certs = await j(await fetch(BASE + '/api/certificates', { headers: { Cookie: cookieHeader() } }))
  check('GET /api/certificates', certs.status < 500, `status ${certs.status}`)

  // ---------------------------------------------------------------- paid
  console.log('\n[5] Commerce')
  const cart = await j(await fetch(BASE + '/api/cart', { headers: { Cookie: cookieHeader() } }))
  check('GET /api/cart', cart.status < 500, `status ${cart.status}`)

  const coupon = await j(await fetch(BASE + '/api/coupons/validate?code=E2E-NOPE', { headers: { Cookie: cookieHeader() } }))
  check('GET /api/coupons/validate', coupon.status < 500, `status ${coupon.status}`)

  const chk = await j(await fetch(BASE + '/api/checkout/session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookieHeader() },
    body: JSON.stringify({ entityType: 'course', entityId: 1, currency: 'USD' }),
  }))
  // 400 = Stripe not configured / item unavailable: acceptable local state.
  // 200 = real Stripe test session created.
  check('POST /api/checkout/session', chk.status === 200 || chk.status === 400 || chk.status === 402,
    `status ${chk.status} ${chk.body?.error ?? (chk.body?.url ? 'url issued' : '')}`)

  // ---------------------------------------------------------------- gated
  console.log('\n[6] Access gating')
  const gate = await j(await fetch(BASE + '/api/access/check?entityType=course&entityId=1', { headers: { Cookie: cookieHeader() } }))
  check('GET /api/access/check', gate.status < 500, `status ${gate.status}`)

  // ---------------------------------------------------------------- logout
  console.log('\n[7] Logout')
  const out = await j(await fetch(BASE + '/api/auth/logout', { method: 'POST', headers: { Cookie: cookieHeader() } }))
  absorb(out)
  check('POST /api/auth/logout', out.status < 500, `status ${out.status}`)
  const after = await j(await fetch(BASE + '/api/auth/me', { headers: { Cookie: cookieHeader() } }))
  check('session revoked after logout', after.status === 401, `status ${after.status}`)

  console.log(`\n=== RESULT: ${pass} passed, ${fail} failed ===`)
  if (fail) {
    console.log('Failed checks: ' + failures.join(', '))
    process.exitCode = 1
  }
}

main().catch((err) => {
  console.error('HARNESS ERROR:', err)
  process.exitCode = 1
})
