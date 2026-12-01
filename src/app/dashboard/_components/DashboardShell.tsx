import Link from 'next/link'
import { AppSurface } from '@/components/layout/AppSurface'
import { getSessionUser } from '@/lib/session'
import { query } from '@/lib/turso'
import { banner } from './reference-images'
import { CONTAINER } from '@/lib/layout'

export type DashboardSection = 'Dashboard' | 'Profile' | 'Memberships' | 'Courses' | 'Assignments' | 'Certificates' | 'Marksheet' | 'Books' | 'Reading' | 'Community' | 'Groups' | 'Notifications' | 'Orders'

const MENU: { label: DashboardSection; href: string }[] = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Courses', href: '/dashboard/courses' },
  { label: 'Assignments', href: '/dashboard/assignments' },
  { label: 'Books', href: '/dashboard/library' },
  { label: 'Reading', href: '/dashboard/reading' },
  { label: 'Community', href: '/dashboard/community' },
  { label: 'Groups', href: '/community' },
  { label: 'Memberships', href: '/dashboard/memberships' },
  { label: 'Orders', href: '/dashboard/orders' },
  { label: 'Notifications', href: '/dashboard/notifications' },
  { label: 'Certificates', href: '/dashboard/certificates' },
  { label: 'Marksheet', href: '/dashboard/marksheet' },
  { label: 'Profile', href: '/dashboard/profile' },
]

interface ProfileRow {
  full_name?: string | null
  first_name?: string | null
  last_name?: string | null
  display_name?: string | null
  email?: string | null
}

/** Generic student avatar from the reference capture (light ring, grey silhouette). */
function Avatar({ size = 112 }: { size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="relative block shrink-0 overflow-hidden rounded-full border-[5px] border-white bg-[#e2e3e6] shadow-[0_1px_3px_rgba(0,0,0,.12)]"
      style={{ width: size, height: size }}
    >
      <span className="absolute left-1/2 top-[18%] h-[31%] w-[31%] -translate-x-1/2 rounded-full bg-[#9ea1a8]" />
      <span className="absolute bottom-[-6%] left-1/2 h-[47%] w-[62%] -translate-x-1/2 rounded-[50%_50%_0_0] bg-[#9ea1a8]" />
    </span>
  )
}

/**
 * Shared student dashboard chrome: the profile card and the vertical menu on the
 * left, and one white content card on the right. Every dashboard page renders
 * through this shell so the two columns line up identically across the app.
 */
export async function DashboardShell({
  active,
  children,
  contentClassName = '',
}: {
  active: DashboardSection | null
  children: React.ReactNode
  contentClassName?: string
}) {
  const user = await getSessionUser()
  let profile: ProfileRow | null = null
  let points = 0
  if (user) {
    try {
      const rows = await query<ProfileRow>('SELECT * FROM profiles WHERE auth_user_id = ? LIMIT 1', [user.uid])
      profile = rows[0] ?? null
      const counts = await query<{ n: number }>(`
        SELECT (SELECT COUNT(*) FROM enrollments WHERE auth_user_id = ?) +
               (SELECT COUNT(*) FROM access_grants WHERE auth_user_id = ? AND entity_type = 'book') AS n
      `, [user.uid, user.uid]).catch(() => [])
      points = Number(counts[0]?.n ?? 0)
    } catch {
      // Profile table may be unavailable in a fresh install — keep the chrome usable.
    }
  }

  const name =
    profile?.full_name ||
    [profile?.first_name, profile?.last_name].filter(Boolean).join(' ') ||
    profile?.display_name ||
    user?.email?.split('@')[0] ||
    'Student'
  const role = user?.role && user.role !== 'student' ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'Student'

  return (
    <AppSurface>
      <main className={`dashboard-shell ${CONTAINER} pb-16 pt-9`}>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          <aside className="w-full shrink-0 lg:w-[274px]">
            <section className="overflow-hidden rounded-[10px] border border-[#e6e6e6] bg-white">
              <div className="h-[88px] w-full bg-cover bg-center" style={{ backgroundImage: `url(${banner})` }} />
              <div className="-mt-[54px] flex flex-col items-center px-3 pb-14 text-center">
                <Avatar />
                <p className="mt-4 text-[15px] font-bold leading-[1.3] text-[#111]">{name}</p>
                <p className="text-[15px] text-[#111]">({points}) Points</p>
                <p className="mt-0.5 text-[13px] text-[#4b5563]">{role}</p>
                <Link
                  href="/dashboard/profile"
                  className="mt-5 inline-flex h-[44px] w-[108px] items-center justify-center rounded-[8px] bg-[#6662ff] text-[14px] font-medium text-white no-underline transition-colors hover:bg-[#3a34df]"
                >
                  Edit
                </Link>
              </div>
            </section>

            <nav aria-label="Student dashboard" className="mt-5 overflow-hidden rounded-[10px] bg-[#f5f6fa] py-1">
              {MENU.map((item) => {
                const current = item.label === active
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    aria-current={current ? 'page' : undefined}
                    className={`flex h-[44px] items-center px-5 text-[14px] no-underline transition-colors ${
                      current ? 'bg-[#6662ff] font-semibold text-white' : 'text-[var(--color-text-on-light)] hover:bg-[#eceef5]'
                    }`}
                  >
                    {item.label}
                  </Link>
                )
              })}
            </nav>
          </aside>

          <section className={`min-w-0 flex-1 rounded-[10px] border border-[#e6e6e6] bg-white ${contentClassName}`}>
            {children}
          </section>
        </div>
      </main>
    </AppSurface>
  )
}
