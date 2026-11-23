import { afterAll, describe, expect, it, vi } from 'vitest'
import { POST as webhookPOST } from '../src/app/api/webhooks/flutterwave/route'
import { GET as gateGET } from '../src/app/api/memberships/gate/route'
import { POST as progressPOST } from '../src/app/api/progress/route'
import { getClient, query } from '../src/lib/turso'

afterAll(async () => {
  await (await getClient()).close()
})

const mocks = vi.hoisted(() => ({ uid: 'integration-user' as string | null }))
vi.mock('@/lib/session', () => ({
  getCurrentUserId: async () => mocks.uid,
  getSessionUser: async () =>
    mocks.uid
      ? { uid: mocks.uid, email: 'integration@lena.local', emailVerified: true, role: 'student', name: 'Integration' }
      : null,
}))

function jsonRequest(body: unknown, headers: Record<string, string> = {}) {
  return new Request('http://127.0.0.1:3000/api/test', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  })
}

const WEBHOOK_HASH = 'local-webhook-hash'

function webhookRequest(payload: unknown, hash?: string) {
  return new Request('http://127.0.0.1:3000/api/webhooks/flutterwave', {
    method: 'POST',
    headers: hash ? { 'verif-hash': hash } : {},
    body: JSON.stringify(payload),
  })
}

function mockFlutterwaveVerify(amount = 75, status = 'successful') {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({
    status: 'success',
    data: { id: 12345, tx_ref: 'sp_order_integration_1', status, amount, currency: 'USD' },
  }), { status: 200, headers: { 'Content-Type': 'application/json' } })))
}

describe('Flutterwave webhook', () => {
  it('rejects a missing verif-hash', async () => {
    const res = await webhookPOST(webhookRequest({ event: 'charge.completed', data: {} }))
    expect(res.status).toBe(401)
  })

  it('rejects an invalid verif-hash', async () => {
    const res = await webhookPOST(webhookRequest({ event: 'charge.completed', data: {} }, 'wrong'))
    expect(res.status).toBe(401)
  })

  it('re-verifies, fulfils the pending order and is idempotent', async () => {
    await query(
      `INSERT OR REPLACE INTO orders (id, auth_user_id, status, total, currency, entity_type, entity_id, flutterwave_tx_ref)
       VALUES ('order_integration_1', 'integration-user', 'pending', 7500, 'usd', 'course', 1, 'sp_order_integration_1')`,
    )
    await query(
      `INSERT OR REPLACE INTO order_items (id, order_id, product_type, product_id, price)
       VALUES ('item_integration_1', 'order_integration_1', 'course', '1', 7500)`,
    )
    mockFlutterwaveVerify()
    const payload = {
      event: 'charge.completed',
      data: { id: 12345, tx_ref: 'sp_order_integration_1', status: 'successful', amount: 75, currency: 'USD' },
    }
    const first = await webhookPOST(webhookRequest(payload, WEBHOOK_HASH))
    expect(first.status).toBe(200)
    const orders = await query<{ id: string; status: string; flutterwave_transaction_id: string }>(
      "SELECT id, status, flutterwave_transaction_id FROM orders WHERE id = 'order_integration_1'",
    )
    expect(orders[0]?.status).toBe('paid')
    expect(orders[0]?.flutterwave_transaction_id).toBe('12345')

    const enrollments = await query<{ id: string }>(
      "SELECT id FROM enrollments WHERE auth_user_id = 'integration-user' AND course_id = '1'",
    )
    expect(enrollments).toHaveLength(1)

    const second = await webhookPOST(webhookRequest(payload, WEBHOOK_HASH))
    expect(second.status).toBe(200)
    expect((await second.json()).duplicate).toBe(true)
    expect((await query<{ id: string }>(
      "SELECT id FROM enrollments WHERE auth_user_id = 'integration-user' AND course_id = '1'",
    ))).toHaveLength(1)
    vi.unstubAllGlobals()
  })

  it('rejects an amount mismatch', async () => {
    await query(
      `INSERT OR REPLACE INTO orders (id, auth_user_id, status, total, currency, entity_type, entity_id, flutterwave_tx_ref)
       VALUES ('order_integration_2', 'integration-user', 'pending', 7500, 'usd', 'course', 2, 'sp_order_integration_2')`,
    )
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({
      status: 'success',
      data: { id: 22222, tx_ref: 'sp_order_integration_2', status: 'successful', amount: 10 },
    }), { status: 200 })))
    const res = await webhookPOST(webhookRequest({
      event: 'charge.completed',
      data: { id: 22222, tx_ref: 'sp_order_integration_2', status: 'successful', amount: 10 },
    }, WEBHOOK_HASH))
    expect(res.status).toBe(400)
    vi.unstubAllGlobals()
  })
})

describe('enrollment / membership gating', () => {
  it('allows public resources and gates paid resources without a membership', async () => {
    const base = 'http://127.0.0.1:3000/api/memberships/gate'
    const pub = await gateGET(new Request(`${base}?resource=public`))
    expect(pub.status).toBe(200)
    expect((await pub.json()).allowed).toBe(true)
    const paid = await gateGET(new Request(`${base}?resource=paid&auth_user_id=integration-user`))
    expect(paid.status).toBe(200)
    expect((await paid.json()).allowed).toBe(false)
  })
})

describe('lesson progress', () => {
  it('rejects unauthenticated writes with 401', async () => {
    mocks.uid = null
    const res = await progressPOST(jsonRequest({ lessonId: 'anon-lesson', completed: true }))
    expect(res.status).toBe(401)
    expect(await query<{ id: string }>("SELECT id FROM lesson_progress WHERE lesson_id = 'anon-lesson'")).toHaveLength(0)
    mocks.uid = 'integration-user'
  })

  it('rejects malformed payloads', async () => {
    const res = await progressPOST(jsonRequest({ lessonId: '' }))
    expect(res.status).toBe(400)
  })

  it('upserts progress and returns it', async () => {
    const res = await progressPOST(jsonRequest({ lessonId: 'integration-lesson', completed: true, percent: 100 }))
    expect(res.status).toBe(200)
    const rows = await query<{ completed: number; percent: number }>(
      "SELECT completed, percent FROM lesson_progress WHERE lesson_id = 'integration-lesson'",
    )
    expect(rows[0]?.completed).toBe(1)
    expect(rows[0]?.percent).toBe(100)
  })
})
