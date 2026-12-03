import Link from 'next/link'
import { AppSurface } from '@/components/layout/AppSurface'
import { getSessionUser } from '@/lib/session'
import { query } from '@/lib/turso'
import { banner } from './reference-images'
import { DashboardMenuToggle } from './DashboardMenuToggle'

export type DashboardSection = 'Dashboard' | 'Profile' | 'Memberships' | 'Courses' | 'Assignments' | 'Certificates' | 'Marksheet' | 'Books' | 'Reading' | 'Community' | 'Groups' | 'Notifications' | 'Orders'

/** Reference student-dashboard menu (exact labels + order from the capture). */
const MENU: { label: DashboardSection; href: string }[] = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Profile', href: '/dashboard/profile' },
  { label: 'Memberships', href: '/dashboard/memberships' },
  { label: 'Courses', href: '/dashboard/courses' },
  { label: 'Certificates', href: '/dashboard/certificates' },
]

interface ProfileRow {
  full_name?: string | null
  first_name?: string | null
  last_name?: string | null
  display_name?: string | null
  email?: string | null
}

/**
 * Shared student dashboard chrome, faithfully reproducing the reference
 * ezycourse `_stdntPrfl_*` template: a left profile card + vertical menu and a
 * right `_student_main_content` column. Every dashboard page renders through
 * this shell so the two columns line up identically across the app.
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
    <AppSurface surfaceClassName="dashboard-ref">
      <link rel="stylesheet" href="/dashboard-ref.css" />
      <div className="dashboard-ref">
        <DashboardMenuToggle />
        <div className="container mx-auto">
          <div className="row">
            <div className="col-12 col-md-4 col-lg-3 col-xl-3 _stdntPrfl_lft_sidebar">
              <div className="_stdntPrfl_lft">
              <div className="_stdntPrfl_user _dis_flex_all relative z-[1] !mb-6">
                <div className="absolute left-0 top-0 z-[-1] h-28 w-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={banner} alt="User cover picture" className="h-auto max-h-full object-cover" />
                </div>
                <div className="_stdntPrfl_user_pic _mar_b15">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/human_icon.png" alt="User profile picture" className="_stdntPrfl_user_img" />
                </div>
                <h1 className="_stdntPrfl_user_titl _text_center _mar_b5 _titl3">{name}</h1>
                <div>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="_gamification_badge_img _mar_b6" src="/badge-01.png" alt="Achievement badge" />
                </div>
                <div>
                  <p style={{ fontWeight: 600 }}>({points}) Points</p>
                </div>
                <p className="_stdntPrfl_user_txt _mar_b15">{role}</p>
                <Link
                  href="/dashboard/profile"
                  className="ant-btn ant-btn-default _edit_btn_prfl ezy_btn_primary sys-primary-bg sys-primary-border"
                >
                  <span>Edit</span>
                </Link>
              </div>

              <div className="_stdntPrfl_lft_tab _mar_b10 overflow-hidden rounded-[10px]">
                <div className="_stdntPrfl_lft_tab_itm">
                  <ul className="_stdntPrfl_lft_ul !p-0" data-label="student-dashboard-menu">
                    {MENU.map((item) => {
                      const current = item.label === active
                      return (
                        <li key={item.label} className="flex w-full">
                          <Link
                            href={item.href}
                            rel="noreferrer"
                            aria-current={current ? 'page' : undefined}
                            className={`_stdntPrfl_lft_li w-full hover:bg-ezy-primary hover:text-ezy-primary-fg ${
                              current ? 'sys-primary-bg bg-ezy-primary text-ezy-primary-fg' : 'text-black'
                            }`}
                          >
                            {item.label}
                          </Link>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div className="col-12 col-md-12 col-lg-12 col-xl-9">
            <main className={`_student_main_content ${contentClassName}`}>{children}</main>
          </div>
          </div>
        </div>
      </div>
    </AppSurface>
  )
}