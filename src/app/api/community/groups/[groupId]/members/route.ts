import { NextResponse } from 'next/server'
import { getCurrentUserId } from '@/lib/session'
import { getSpaceById } from '@/lib/community'
import { hasEntityAccess } from '@/lib/access'
import { getMembership, listMemberRecords } from '@/lib/community-members'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Ctx = { params: Promise<{ groupId: string }> }

async function canView(spaceId: number, access: string): Promise<boolean> {
  if (access === 'free') return true
  const uid = await getCurrentUserId()
  if (!uid) return false
  if ((await getMembership(uid, spaceId))?.status === 'active') return true
  return (await hasEntityAccess(uid, 'community', spaceId)).allowed
}

/** Member directory for a space (joined members only). */
export async function GET(_req: Request, { params }: Ctx) {
  const { groupId } = await params
  const space = await getSpaceById(groupId)
  if (!space) return NextResponse.json({ error: 'Group not found' }, { status: 404 })
  if (!(await canView(space.id, space.access))) {
    return NextResponse.json({ members: [], requiresMembership: true })
  }
  const records = await listMemberRecords(space.id)
  const members = (records ?? [])
    .filter((m) => m.status === 'active')
    .map((m) => ({ name: m.name || 'Member', role: m.role, joinedAt: m.joined_at }))
  return NextResponse.json({ members })
}