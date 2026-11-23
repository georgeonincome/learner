import Link from 'next/link'
import { listSpaces } from '@/lib/community'
import { listJoinedSpaces } from '@/lib/community-members'
import { getSessionUser } from '@/lib/session'
import { parseJson } from '@/lib/content'
import { DashboardShell } from '../_components/DashboardShell'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Community — SavvyPro' }

export default async function CommunityIndexPage() {
  const spaces = await listSpaces()
  const user = await getSessionUser()
  const joined = await listJoinedSpaces(user?.uid)
  const joinedIds = new Set(joined.map((j) => String(j.id)))

  return (
    <DashboardShell active={null} contentClassName="p-7">
      <h1 className="mb-2 text-[22px] font-bold text-[#111]">Community spaces</h1>
      <p className="mb-6 text-[13px] text-[#6b7280]">Groups you have joined and groups open to members.</p>

      <section className="mb-8" aria-label="Your groups">
        <h2 className="mb-3 text-[15px] font-bold text-[#111]">Your groups</h2>
        {joined.length === 0 ? (
          <p className="rounded-[10px] border border-dashed border-[#e6e6e6] bg-white p-5 text-[13px] text-[#6b7280]">
            You haven&apos;t joined a group yet. Choose one from the spaces below.
          </p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {joined.map((j) => (
              <li key={j.membershipId}>
                <Link href={`/dashboard/community/${j.id}`} className="no-underline block rounded-[10px] border border-[#6662ff]/40 bg-white p-4 transition-colors hover:border-[#6662ff]">
                  <p className="mb-1 text-[11px] uppercase tracking-wide text-[#6662ff]">{j.role} · joined</p>
                  <h3 className="text-[14px] font-bold text-[#111]">{j.name}</h3>
                  <p className="mt-1 text-[12px] text-[#6b7280]">{j.tagline}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-label="All groups">
        <h2 className="mb-3 text-[15px] font-bold text-[#111]">All groups</h2>
        {spaces.length === 0 ? (
          <p className="text-[13px] text-[#6b7280]">No groups are open yet.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {spaces.map((s) => {
              const isJoined = joinedIds.has(String(s.id))
              return (
                <Link key={s.id} href={`/dashboard/community/${s.id}`} className="no-underline block rounded-[10px] border border-[#e6e6e6] bg-white p-5 transition-colors hover:border-[#6662ff]">
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <p className="text-[11px] uppercase tracking-wide text-[#9ca3af] capitalize">{s.access} group</p>
                    {isJoined && <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">Joined</span>}
                  </div>
                  <h3 className="mb-1 text-[15px] font-bold text-[#111]">{s.name}</h3>
                  <p className="text-[13px] text-[#6b7280]">{s.tagline}</p>
                  <p className="mt-3 text-[11px] text-[#9ca3af]">
                    {s.member_count} members · {parseJson<string[]>(s.channels, ['General']).length} channels
                  </p>
                </Link>
              )
            })}
          </div>
        )}
      </section>
    </DashboardShell>
  )
}
