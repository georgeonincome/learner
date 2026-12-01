import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getSessionUser } from '@/lib/session'
import {
  getJoinInfo, joinSpace, leaveSpace, listJoinedSpaces, type JoinResult,
} from '@/lib/community-members'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const spaceIdSchema = z.union([
  z.number().int().positive(),
  z.string().regex(/^\d+$/, 'spaceId must be a positive integer').transform(Number),
])
const joinSchema = z.object({ spaceId: spaceIdSchema })

function joinErrorResponse(result: Extract<JoinResult, { ok: false }>) {
  const status = result.code === 'invalid_user' ? 401
    : result.code === 'space_not_found' || result.code === 'space_unavailable' ? 404
      : result.code === 'entitlement_required' ? 402
        : result.code === 'invalid_space' ? 400 : 500
  return NextResponse.json({ error: result.message, code: result.code }, { status })
}

/** Session-scoped membership list (optionally scoped to one space for join UI). */
export async function GET(req: Request) {
  const user = await getSessionUser()
  // Anonymous visitors have no membership data; a neutral payload avoids
  // expected 401 console errors on public community pages.
  if (!user) return NextResponse.json({ signedIn: false, memberships: [] })

  const raw = new URL(req.url).searchParams.get('spaceId')
  const parsedSpaceId = raw === null ? null : spaceIdSchema.safeParse(raw)
  if (parsedSpaceId && !parsedSpaceId.success) {
    return NextResponse.json({ error: 'Invalid spaceId' }, { status: 400 })
  }
  const spaceId = parsedSpaceId?.success ? parsedSpaceId.data : null
  const info = spaceId === null ? null : await getJoinInfo(user.uid, spaceId)

  return NextResponse.json({
    signedIn: true,
    memberships: await listJoinedSpaces(user.uid),
    ...(spaceId !== null ? {
      spaceId,
      membership: info?.membership ?? null,
      access: info?.access ?? null,
      entitlementRequired: info?.entitlementRequired ?? false,
      hasEntitlement: info?.hasEntitlement ?? false,
      canJoin: info?.canJoin ?? false,
      reason: info?.reason ?? 'space_unavailable',
    } : {}),
  })
}

/** Join a group. The uid comes from the session, never from the request body. */
export async function POST(req: Request) {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'Sign in required' }, { status: 401 })

  const parsed = joinSchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'A valid spaceId is required' }, { status: 400 })

  const result = await joinSpace(user.uid, parsed.data.spaceId)
  if (!result.ok) return joinErrorResponse(result)
  return NextResponse.json({
    ok: true,
    alreadyJoined: !result.created,
    membership: result.member,
  }, { status: result.created ? 201 : 200 })
}

/** Leave a group. Only the caller's own membership can be removed. */
export async function DELETE(req: Request) {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'Sign in required' }, { status: 401 })

  const raw = new URL(req.url).searchParams.get('spaceId')
  const parsed = spaceIdSchema.safeParse(raw)
  if (!parsed.success) return NextResponse.json({ error: 'A valid spaceId query parameter is required' }, { status: 400 })

  const result = await leaveSpace(user.uid, parsed.data)
  if (!result.ok) return NextResponse.json({ error: result.message, code: result.code }, { status: 400 })
  return NextResponse.json({ ok: true, removed: result.removed })
}
