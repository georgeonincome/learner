import { NextResponse } from 'next/server'
import { z } from 'zod'
import { requireAdminPermission } from '@/lib/admin-guard'
import { PERMISSIONS } from '@/lib/rbac'
import {
  joinSpace, listMemberRecords, removeMember, updateMember, countActiveMembers,
} from '@/lib/community-members'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Ctx = { params: Promise<{ spaceId: string }> }

const spaceIdSchema = z.string().regex(/^\d+$/, 'spaceId must be a positive integer').transform(Number)
const targetSchema = z.string().min(1).max(200)
const patchSchema = z.object({
  authUserId: targetSchema,
  status: z.enum(['active', 'inactive']).optional(),
  role: z.enum(['member', 'moderator', 'admin']).optional(),
})

async function adminSpace(req: Request, ctx: Ctx) {
  const admin = await requireAdminPermission(PERMISSIONS.POSTS_MANAGE)
  if (!admin) return { error: NextResponse.json({ error: 'Admin access required' }, { status: 403 }) }
  const parsed = spaceIdSchema.safeParse((await ctx.params).spaceId)
  if (!parsed.success) return { error: NextResponse.json({ error: 'Invalid spaceId' }, { status: 400 }) }
  void req
  return { admin, spaceId: parsed.data } as const
}

/** Admin roster for a space. */
export async function GET(req: Request, ctx: Ctx) {
  const guard = await adminSpace(req, ctx)
  if ('error' in guard) return guard.error
  const members = await listMemberRecords(guard.spaceId)
  if (members === null) return NextResponse.json({ error: 'Group not found' }, { status: 404 })
  return NextResponse.json({ spaceId: guard.spaceId, members, activeCount: await countActiveMembers(guard.spaceId) })
}

/** Admin adds a member (same entitlement rules as a public join). */
export async function POST(req: Request, ctx: Ctx) {
  const guard = await adminSpace(req, ctx)
  if ('error' in guard) return guard.error
  const parsed = z.object({ authUserId: targetSchema }).safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'A valid authUserId is required' }, { status: 400 })

  const result = await joinSpace(parsed.data.authUserId, guard.spaceId)
  if (!result.ok) {
    const status = result.code === 'space_not_found' ? 404
      : result.code === 'entitlement_required' ? 402
        : result.code === 'invalid_space' || result.code === 'invalid_user' ? 400 : 500
    return NextResponse.json({ error: result.message, code: result.code }, { status })
  }
  return NextResponse.json({ ok: true, membership: result.member }, { status: result.created ? 201 : 200 })
}

/** Admin deactivates/re-activates or changes a member's role. */
export async function PATCH(req: Request, ctx: Ctx) {
  const guard = await adminSpace(req, ctx)
  if ('error' in guard) return guard.error
  const parsed = patchSchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Invalid member payload' }, { status: 400 })
  const { authUserId, ...patch } = parsed.data
  if (!patch.status && !patch.role) return NextResponse.json({ error: 'Provide a status or role' }, { status: 400 })

  const result = await updateMember(guard.spaceId, authUserId, patch)
  if (!result.ok) {
    const status = result.code === 'not_found' ? 404
      : result.code === 'error' ? 500 : 400
    return NextResponse.json({ error: result.message, code: result.code }, { status })
  }
  return NextResponse.json({ ok: true, membership: result.member })
}

/** Admin removes a member record entirely (?authUserId=...). */
export async function DELETE(req: Request, ctx: Ctx) {
  const guard = await adminSpace(req, ctx)
  if ('error' in guard) return guard.error
  const raw = new URL(req.url).searchParams.get('authUserId')
  const parsed = targetSchema.safeParse(raw)
  if (!parsed.success) return NextResponse.json({ error: 'A valid authUserId query parameter is required' }, { status: 400 })

  const result = await removeMember(guard.spaceId, parsed.data)
  if (!result.ok) {
    const status = result.code === 'not_found' ? 404 : result.code === 'error' ? 500 : 400
    return NextResponse.json({ error: result.message, code: result.code }, { status })
  }
  return NextResponse.json({ ok: true, removed: true })
}
