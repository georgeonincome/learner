import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { getSessionUser } from '@/lib/session'
import { query } from '@/lib/turso'
import { buildMetadata } from '@/lib/seo'
import { SiteHeaderServer } from '@/components/layout/SiteHeaderServer'
import { Footer } from '@/components/layout/Footer'
import { AccountSettings } from '@/components/account/AccountSettings'
import { CONTAINER } from '@/lib/layout'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = buildMetadata({
  title: 'Account settings',
  description: 'Manage your SavvyPro profile, email and password.',
  path: '/user',
  noIndex: true,
})

export default async function UserPage() {
  const user = await getSessionUser()
  if (!user) redirect('/signin?callbackUrl=/user')
  if (!user.emailVerified) redirect('/verify')
  const rows = await query<any>('SELECT * FROM profiles WHERE auth_user_id = ? LIMIT 1', [user.uid])
  const row = rows[0]
  const profile = row ? {
    full_name: row.full_name, first_name: row.first_name, last_name: row.last_name,
    email: row.email, phone: row.phone, timezone: row.timezone, role: row.role, display_name: row.display_name,
  } : null
  return (
    <>
      <SiteHeaderServer />
      <main id="__next-content" className="min-h-[70vh] bg-[var(--color-light-gray)]">
        <div className={`${CONTAINER} py-9`}>
          <h1 className="mb-6 text-[22px] font-bold text-[#111]">Account settings</h1>
          <div className="mx-auto max-w-[876px]">
            <AccountSettings profile={profile} email={user.email ?? ''} emailVerified={user.emailVerified} />
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
