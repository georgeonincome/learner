import { redirect } from 'next/navigation'
import { getCurrentUserId } from '@/lib/session'
import { query } from '@/lib/turso'
import { DashboardShell } from '../_components/DashboardShell'
import { SearchCard } from '../_components/SearchCard'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'My memberships — SavvyPro' }

export default async function MembershipsPage() {
  const uid = await getCurrentUserId()
  if (!uid) redirect('/signin?callbackUrl=/dashboard/memberships')
  const memberships = await query<{
    id: string; tier: string; status: string; starts_at: string; ends_at: string; auto_renew: number
  }>(
    `SELECT id, tier, status, starts_at, ends_at, auto_renew FROM memberships
       WHERE auth_user_id = ? ORDER BY starts_at DESC`, [uid],
  ).catch(() => [])

  return (
    <DashboardShell active="Memberships">
      <SearchCard
        title="Memberships"
        placeholder="Search membership"
        rows={memberships.map((m) => ({
          id: m.id,
          title: m.tier,
          subtitle: `Valid until ${new Date(m.ends_at).toLocaleDateString()} · ${m.auto_renew ? 'Auto-renewing' : 'No auto-renew'}`,
          badge: m.status,
        }))}
        action={{ label: 'View tiers', href: '/membership' }}
      />
    </DashboardShell>
  )
}
