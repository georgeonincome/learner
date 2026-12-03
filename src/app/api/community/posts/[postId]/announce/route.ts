import { NextResponse } from 'next/server'
import { z } from 'zod'
import { query } from '@/lib/turso'
import { getCurrentUserId } from '@/lib/session'
import { isSpaceModerator } from '@/lib/community-members'
import { setPostAnnouncement } from '@/lib/community'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Ctx = { params: Promise<{ postId: string }> }

export async function POST(req: Request, { params }: Ctx) {
  const { postId } = await params
  const uid = await getCurrentUserId()
  if (!uid) return NextResponse.json({ error: 'Sign in required' }, { status: 401 })
  const rows = await query<{ space_id: number }>('SELECT space_id FROM community_posts WHERE id = ? AND deleted_at IS NULL LIMIT 1', [postId])
  const spaceId = rows[0]?.space_id
  if (!spaceId) return NextResponse.json({ error: 'Post not found' }, { status: 404 })
  if (!(await isSpaceModerator(uid, spaceId))) return NextResponse.json({ error: 'Moderator access required' }, { status: 403 })
  const parsed = z.object({ isAnnouncement: z.boolean() }).safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'isAnnouncement boolean required' }, { status: 400 })
  const ok = await setPostAnnouncement(postId, parsed.data.isAnnouncement)
  return NextResponse.json({ ok })
}