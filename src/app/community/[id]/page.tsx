import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getSpaceById, listSpaces } from '@/lib/community'
import { parseJson } from '@/lib/content'
import { query } from '@/lib/turso'
import { JoinButton } from '@/components/community/JoinButton'
import { GroupFeed } from '@/components/community/GroupFeed'
import { getMembershipStatus } from '@/lib/community-members'
import { isAdminActor } from '@/lib/rbac'
import { getSessionUser } from '@/lib/session'
import { PublicShell } from '@/components/site/PublicShell'
import { CONTAINER } from '@/lib/layout'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const space = await getSpaceById(id)
  return { title: space ? space.name : 'Community' }
}

export default async function PublicGroupPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const space = await getSpaceById(id)
  if (!space) notFound()

  const session = await getSessionUser()
  const membership = session ? await getMembershipStatus(session.uid, space.id) : null
  const joined = !!membership?.joined
  const canModerate = !!session && (
    (await isAdminActor(session.uid)) ||
    (joined && (membership?.role === 'moderator' || membership?.role === 'admin'))
  )
  const channels = parseJson<string[]>(space.channels, ['General'])
  const postCount = Number(
    (space as unknown as { post_count?: number }).post_count ??
    (await query<{ n: number }>(
      'SELECT COUNT(*) AS n FROM community_posts WHERE space_id = ? AND deleted_at IS NULL',
      [String(space.id)],
    ).catch(() => []))[0]?.n ?? 0,
  )

  // Cover art (media library) with a graceful gradient fallback.
  let cover: string | null = null
  const coverRows = await query<{ url: string }>(
    'SELECT url FROM media WHERE id = ? LIMIT 1',
    [String((space as unknown as { cover_media_id?: string }).cover_media_id ?? '')],
  ).catch(() => [])
  if (coverRows[0]?.url) cover = coverRows[0].url

  const related = (await listSpaces()).filter((s) => String(s.id) !== String(space.id)).slice(0, 3)
  const gateCopy = session
    ? 'You have access — open the discussion feed to post and take part.'
    : 'Join this community to post and take part in member discussions.'

  return (
    <PublicShell page="community">
      <div className="bg-[#f7f8fb] pb-16">
        {/* Cover banner */}
        <div className="relative h-[220px] w-full overflow-hidden bg-[linear-gradient(135deg,#6662ff_0%,#3a34df_100%)] md:h-[280px]">
          {cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={cover} alt="" className="h-full w-full object-cover" />
          ) : null}
          <div className="absolute inset-0 bg-black/25" />
        </div>

        {joined ? (
          <>
            <GroupFeed group={{
              id: String(space.id), name: space.name, tagline: space.tagline,
              memberCount: space.member_count, channelCount: channels.length,
              postCount, channels,
            }} canModerate={canModerate}
            headerAction={<JoinButton spaceId={String(space.id)} />}
            />
          </>
        ) : (
        <div className={CONTAINER}>
          {/* Title + Join */}
          <div className="relative z-10 -mt-14 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm md:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <h1 className="font-heading text-2xl font-bold text-slate-900 md:text-3xl">{space.name}</h1>
                {space.tagline ? <p className="mt-2 text-slate-600">{space.tagline}</p> : null}
              </div>
              <JoinButton spaceId={String(space.id)} />
            </div>
            <p className="mt-4 text-sm text-slate-500">{gateCopy}</p>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            {/* About */}
            <div className="lg:col-span-2">
              <div className="rounded-2xl border border-slate-100 bg-white p-6">
                <h2 className="mb-3 font-heading text-lg font-bold text-slate-900">About community</h2>
                <p className="whitespace-pre-wrap leading-7 text-slate-700">
                  {space.description || space.tagline || 'Welcome to this community. Join to take part in the discussion.'}
                </p>
              </div>
            </div>

            {/* Community info */}
            <aside className="space-y-6">
              <div className="rounded-2xl border border-slate-100 bg-white p-6">
                <h2 className="mb-3 font-heading text-base font-bold text-slate-900">Community info</h2>
                <ul className="space-y-2 text-sm text-slate-700">
                  <li className="flex justify-between"><span className="text-slate-500">Members</span><span className="font-medium">{space.member_count}</span></li>
                  <li className="flex justify-between"><span className="text-slate-500">Channels</span><span className="font-medium">{channels.length}</span></li>
                  <li className="flex justify-between"><span className="text-slate-500">Posts</span><span className="font-medium">{postCount}</span></li>
                </ul>
              </div>

              {/* Related community */}
              {related.length ? (
                <div className="rounded-2xl border border-slate-100 bg-white p-6">
                  <h2 className="mb-3 font-heading text-base font-bold text-slate-900">Related community</h2>
                  <ul className="space-y-3">
                    {related.map((r) => (
                      <li key={r.id}>
                        <Link href={`/community/${r.id}`} className="no-underline text-slate-700 hover:text-[#6662ff]">
                          <span className="block font-medium">{r.name}</span>
                          <span className="text-xs text-slate-500">{r.member_count} members</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </aside>
          </div>
        </div>
        )}
      </div>
    </PublicShell>
  )
}