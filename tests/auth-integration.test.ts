import { describe, expect, it } from 'vitest'
import { NextRequest } from 'next/server'
import { POST as loginPOST } from '../src/app/api/auth/login/route'
import { GET as meGET } from '../src/app/api/auth/me/route'
import { registerUser, authenticate, verifyPassword, getUserByEmail, resetPassword, createPasswordResetToken } from '../src/lib/auth'

function post(body: unknown) {
  return new NextRequest('http://127.0.0.1:3000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

const email = `auth-test-${Date.now()}@example.com`

describe('first-party Turso authentication', () => {
  it('hashes passwords and authenticates against the users table', async () => {
    const user = await registerUser({ email, password: 'TestPass123!', firstName: 'Test', lastName: 'Learner' })
    expect(user.email).toBe(email)
    expect(user.password_hash).not.toContain('TestPass123!')
    expect(await verifyPassword('TestPass123!', user.password_hash)).toBe(true)
    expect(await verifyPassword('wrong', user.password_hash)).toBe(false)
    expect((await authenticate(email, 'TestPass123!'))?.id).toBe(user.id)
    expect(await authenticate(email, 'wrong')).toBeNull()
    expect(await getUserByEmail(email.toUpperCase())).not.toBeNull()
  })

  it('issues a password reset token that can replace the password', async () => {
    const user = await getUserByEmail(email)
    const token = await createPasswordResetToken(user!.id)
    expect(await resetPassword(token, 'NewPass123!')).toBe(true)
    expect(await authenticate(email, 'NewPass123!')).not.toBeNull()
    expect(await authenticate(email, 'TestPass123!')).toBeNull()
  })

  it('login endpoint validates and rejects bad credentials', async () => {
    expect((await loginPOST(post({}))).status).toBe(400)
    expect((await loginPOST(post({ email, password: 'wrong' }))).status).toBe(401)
    const ok = await loginPOST(post({ email, password: 'NewPass123!' }))
    expect(ok.status).toBe(200)
    expect((await ok.json()).user.email).toBe(email)
  })

  it('/me without a session cookie is a signed-out probe (200 + null)', async () => {
    const res = await meGET()
    expect(res.status).toBe(200)
    expect(await res.json()).toBeNull()
  })
})
