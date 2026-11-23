import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getSpaceById } from '@/lib/community'
import { parseJson } from '@/lib/content'
import { query } from '@/lib/turso'
import { GroupFeed } from '@/components/community/GroupFeed'
import { JoinButton } from '@/components/community/JoinButton'
import { getJoinInfo } from '@/lib/community-members'
import { getSessionUser } from '@/lib/session'
import { SiteHeaderServer } from '@/components/layout/SiteHeaderServer'
import { CONTAINER } from '@/lib/layout'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const space = await getSpaceById(id)
  return { title: space ? `${space.name} — Community` : 'Community' }
}

/** Public group feed: the same DB-backed component used in the student area. */
export default async function PublicGroupPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const space = await getSpaceById(id)
  if (!space) notFound()
  const postCount = await query<{ n: number }>(
    'SELECT COUNT(*) AS n FROM community_posts WHERE space_id = ? AND deleted_at IS NULL', [String(space.id)],
  ).then((r) => Number(r[0]?.n ?? 0)).catch(() => 0)
  const user = await getSessionUser()
  const joinInfo = await getJoinInfo(user?.uid, space.id)
  const gateCopy = !user
    ? 'Sign in to join this group and take part in discussions.'
    : joinInfo?.membership.joined
      ? `You are a member of this group${joinInfo.membership.role !== 'member' ? ` (${joinInfo.membership.role})` : ''}.`
      : joinInfo?.reason === 'entitlement_required'
        ? 'Paid group — purchase access before joining. Membership is never granted by joining alone.'
        : joinInfo?.reason === 'space_unavailable'
          ? 'This group is not currently open for membership.'
          : 'Join this group to post and take part in member discussions.'

  return (
    <>
      <SiteHeaderServer />
      <main className={`${CONTAINER} py-10`}>
        <Link href="/community" className="mb-6 inline-block text-sm text-[#6662ff] no-underline">← All groups</Link>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-[10px] border border-border-card bg-white p-4">
          <div>
            <p className="font-heading text-sm font-bold text-text-primary">Membership</p>
            <p className="mt-1 text-sm text-text-secondary">{gateCopy}</p>
          </div>
          <JoinButton spaceId={String(space.id)} />
        </div>
        <GroupFeed group={{
          id: String(space.id), name: space.name, tagline: space.tagline,
          memberCount: space.member_count,
          channelCount: parseJson<string[]>(space.channels, ['General']).length,
          postCount,
          channels: parseJson<string[]>(space.channels, ['General']),
        }} />
      </main>
    </>
  )
}
