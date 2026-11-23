import { redirect } from 'next/navigation'
import { getSessionUser } from '@/lib/session'
import { query } from '@/lib/turso'
import { AccountSettings } from '@/components/account/AccountSettings'
import { DashboardShell } from '../_components/DashboardShell'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Profile — SavvyPro' }

/** Student profile — stacked account settings cards inside the dashboard shell. */
export default async function ProfilePage() {
  const user = await getSessionUser()
  if (!user) redirect('/signin?callbackUrl=/dashboard/profile')
  if (!user.emailVerified) redirect('/verify')
  const rows = await query<any>('SELECT * FROM profiles WHERE auth_user_id = ? LIMIT 1', [user.uid]).catch(() => [])
  const row = rows[0]
  const profile = row ? {
    full_name: row.full_name, first_name: row.first_name, last_name: row.last_name,
    email: row.email, phone: row.phone, timezone: row.timezone, role: row.role, display_name: row.display_name,
  } : null

  return (
    <DashboardShell active="Profile" contentClassName="p-7">
      <AccountSettings profile={profile} email={user.email ?? ''} emailVerified={user.emailVerified} />
    </DashboardShell>
  )
}
