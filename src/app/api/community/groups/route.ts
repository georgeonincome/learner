import { NextResponse } from 'next/server'
import { listSpaces } from '@/lib/community'
import { parseJson } from '@/lib/content'
import { query } from '@/lib/turso'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET() {
  const spaces = await listSpaces()
  const counts = await query<{ space_id: string; n: number }>(
    'SELECT space_id, COUNT(*) AS n FROM community_posts WHERE deleted_at IS NULL GROUP BY space_id',
  ).catch(() => [])
  const bySpace = new Map(counts.map((c) => [String(c.space_id), Number(c.n)]))
  return NextResponse.json({
    groups: spaces.map((s) => ({
      id: String(s.id), name: s.name, tagline: s.tagline, description: s.description,
      price: s.access === 'paid' ? 'Paid group' : 'Free',
      memberCount: s.member_count,
      channelCount: parseJson<string[]>(s.channels, ['General']).length,
      postCount: bySpace.get(String(s.id)) ?? 0,
      channels: parseJson<string[]>(s.channels, ['General']),
    })),
  })
}
