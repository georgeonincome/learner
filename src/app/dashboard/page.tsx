import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getCurrentUserId, getSessionUser } from '@/lib/session'
import { listEnrollments } from '@/lib/learning'
import { query } from '@/lib/turso'
import { Library, Users, UsersRound } from 'lucide-react'
import { DashboardShell } from './_components/DashboardShell'

export const dynamic = 'force-dynamic'

/** Student dashboard home — the three summary tiles from the reference capture. */
export default async function DashboardPage() {
  const uid = await getCurrentUserId()
  if (!uid) redirect('/signin?callbackUrl=/dashboard')

  const session = await getSessionUser()
  const [enrollments, memberships, groups] = await Promise.all([
    listEnrollments(uid),
    query<{ id: string }>('SELECT id FROM memberships WHERE auth_user_id = ? AND status = ?', [uid, 'active']).catch(() => []),
    query<{ id: string }>('SELECT id FROM community_posts WHERE author_name = ?', [session?.name ?? '']).catch(() => []),
  ])

  // Each tile is a real link to an existing route. Counts come from the DB; a
  // zero count still opens the destination.
  const stats = [
    { label: 'Courses', value: enrollments.length, href: '/dashboard/courses', icon: Library, iconBg: '#e7f1e8', iconColor: '#c46b74' },
    { label: 'Communities', value: memberships.length, href: '/dashboard/community', icon: UsersRound, iconBg: '#e7f1e8', iconColor: '#6662ff' },
    { label: 'Group', value: groups.length, href: '/community', icon: Users, iconBg: '#e4f3e6', iconColor: '#3cb733' },
  ]

  return (
    <DashboardShell active="Dashboard" contentClassName="p-7">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        {stats.map(({ label, value, href, icon: Icon, iconBg, iconColor }) => (
          <Link
            key={label}
            href={href}
            aria-label={`${label}: ${value}. Open ${label}`}
            className="ui-focus flex h-[250px] cursor-pointer flex-col items-center justify-center rounded-[10px] border border-[#e4e4ef] bg-[#f6f6ff] px-4 text-center no-underline shadow-[0_1px_2px_rgba(16,24,40,.06)] transition-all hover:-translate-y-0.5 hover:border-[#6662ff] hover:shadow-md focus-visible:border-[#6662ff]"
          >
            <span
              aria-hidden="true"
              className="flex h-[78px] w-[78px] items-center justify-center rounded-full"
              style={{ background: iconBg, color: iconColor }}
            >
              <Icon size={34} strokeWidth={1.6} />
            </span>
            <span className="mt-6 text-[28px] font-bold leading-none text-[#111]">{value}</span>
            <span className="mt-5 text-[16px] text-[#212529]">{label}</span>
          </Link>
        ))}
      </div>
    </DashboardShell>
  )
}
