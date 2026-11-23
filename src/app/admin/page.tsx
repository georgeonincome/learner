import Link from 'next/link'
import { Card } from '@/components/ui/Card'
import { getAdminIdentity } from '@/lib/admin-guard'
import {
  getDashboardStats, getRecentOrders, getPopularBooks, getPopularCourses,
  getRecentAdminActivity,
} from '@/lib/analytics'

export const metadata = { title: 'Admin — SavvyPro' }
export const dynamic = 'force-dynamic'

function Stat({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <Card className="p-4">
      <p className="text-text-muted text-xs mb-1">{label}</p>
      <p className="text-text-primary font-bold text-2xl">{value}</p>
      {hint ? <p className="text-text-secondary text-[11px] mt-1">{hint}</p> : null}
    </Card>
  )
}

const sections = [
  { label: 'Books', href: '/admin/books', description: 'Create, edit and publish books' },
  { label: 'Courses', href: '/admin/courses', description: 'Create and edit courses' },
  { label: 'Curriculum & lessons', href: '/admin/lessons', description: 'Manage modules and lessons' },
  { label: 'Blog posts', href: '/admin/posts', description: 'Write and schedule articles' },
  { label: 'Memberships', href: '/admin/memberships', description: 'Plans and subscriptions' },
  { label: 'Students', href: '/admin/users', description: 'View and manage users' },
  { label: 'Roles & permissions', href: '/admin/roles', description: 'Configure access control' },
  { label: 'Orders & payments', href: '/admin/orders', description: 'Review purchases and refunds' },
  { label: 'Notifications', href: '/admin/notifications', description: 'Announcements and templates' },
  { label: 'Audit log', href: '/admin/audit', description: 'Administrative activity trail' },
  { label: 'Media library', href: '/admin/media', description: 'Upload and organise assets' },
  { label: 'Settings', href: '/admin/settings', description: 'Site configuration' },
]

export default async function AdminOverviewPage() {
  const admin = await getAdminIdentity()
  const [stats, orders, popularBooks, popularCourses, activity] = await Promise.all([
    getDashboardStats(), getRecentOrders(), getPopularBooks(), getPopularCourses(), getRecentAdminActivity(),
  ])

  return (
    <div>
      <div className="flex items-end justify-between mb-2">
        <div>
          <h2 className="font-heading font-bold text-2xl text-text-primary mb-1">Overview</h2>
          <p className="text-text-secondary text-sm">
            Live figures from your platform database. Signed in as {admin?.role ?? 'administrator'}.
          </p>
        </div>
        <Link href="/api/admin/analytics" className="text-xs text-primary">Export analytics JSON</Link>
      </div>

      <h3 className="text-text-muted text-xs font-semibold uppercase tracking-wide mt-6 mb-2">Audience</h3>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <Stat label="Total users" value={stats.users.total} />
        <Stat label="Active students" value={stats.users.activeStudents} />
        <Stat label="New registrations (30d)" value={stats.users.newLast30Days} />
        <Stat label="Published posts" value={stats.content.publishedPosts} />
      </div>

      <h3 className="text-text-muted text-xs font-semibold uppercase tracking-wide mb-2">Publishing & learning</h3>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        <Stat label="Books" value={stats.books.total} hint={`${stats.books.published} published · ${stats.books.draft} draft`} />
        <Stat label="Courses" value={stats.courses.total} hint={`${stats.courses.published} published · ${stats.courses.draft} draft`} />
        <Stat label="Active enrolments" value={stats.learning.activeEnrollments} />
        <Stat label="Lesson completions" value={stats.learning.lessonCompletions} />
      </div>

      <h3 className="text-text-muted text-xs font-semibold uppercase tracking-wide mb-2">Memberships & finance</h3>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <Stat label="Active subscriptions" value={stats.memberships.active} hint={`${stats.memberships.expiringSoon} expiring soon`} />
        <Stat label="Revenue" value={`$${(stats.payments.revenueCents / 100).toFixed(2)}`} />
        <Stat label="Pending payments" value={stats.payments.pending} />
        <Stat label="Refunds" value={stats.payments.refunded} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2 mb-8">
        <Card className="p-5">
          <h3 className="font-semibold text-text-primary mb-3">Popular courses</h3>
          {popularCourses.length ? (
            <ul className="text-sm text-text-secondary space-y-2">
              {popularCourses.map((c) => <li key={c.id} className="flex justify-between"><span>{c.title}</span><span>{c.count}</span></li>)}
            </ul>
          ) : <p className="text-sm text-text-muted">No enrolment data yet.</p>}
        </Card>
        <Card className="p-5">
          <h3 className="font-semibold text-text-primary mb-3">Popular books</h3>
          {popularBooks.length ? (
            <ul className="text-sm text-text-secondary space-y-2">
              {popularBooks.map((b) => <li key={b.id} className="flex justify-between"><span>{b.title}</span><span>{b.count}</span></li>)}
            </ul>
          ) : <p className="text-sm text-text-muted">No reading data yet.</p>}
        </Card>
      </div>

      <Card className="p-5 mb-8">
        <h3 className="font-semibold text-text-primary mb-3">Recent transactions</h3>
        {orders.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-text-muted text-xs uppercase"><tr><th className="py-2">Order</th><th>User</th><th>Status</th><th className="text-right">Total</th></tr></thead>
              <tbody className="text-text-secondary">
                {orders.map((o) => (
                  <tr key={o.id} className="border-t border-white/10">
                    <td className="py-2 font-mono text-xs">{o.id.slice(0, 18)}</td>
                    <td className="font-mono text-xs">{o.auth_user_id.slice(0, 12)}</td>
                    <td>{o.status}</td>
                    <td className="text-right">{(o.total / 100).toFixed(2)} {o.currency.toUpperCase()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="text-sm text-text-muted">No orders yet.</p>}
      </Card>

      <Card className="p-5 mb-8">
        <h3 className="font-semibold text-text-primary mb-3">Recent activity</h3>
        {activity.length ? (
          <ul className="text-sm text-text-secondary space-y-1.5">
            {activity.map((a, i) => <li key={i}><span className="text-primary">{a.action}</span> · {a.entity_type} · {a.actor.slice(0, 10)}</li>)}
          </ul>
        ) : <p className="text-sm text-text-muted">No admin activity recorded yet.</p>}
      </Card>

      <h3 className="text-text-muted text-xs font-semibold uppercase tracking-wide mb-2">Manage</h3>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sections.map((s) => (
          <Link key={s.href} href={s.href} className="no-underline">
            <Card className="p-5 hover:border-primary transition-colors">
              <h3 className="font-heading font-bold text-text-primary mb-1">{s.label}</h3>
              <p className="text-text-secondary text-sm">{s.description}</p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
