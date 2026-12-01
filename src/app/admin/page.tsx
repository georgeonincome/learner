import Link from 'next/link'
import {
  Users, UserCheck, GraduationCap, BookOpenText, CircleDollarSign,
  ShoppingCart, ClipboardCheck, FileText, ArrowUpRight, TrendingUp,
} from 'lucide-react'
import type { Metadata } from 'next'
import { getAdminIdentity } from '@/lib/admin-guard'
import {
  getDashboardStats, getRecentOrders, getPopularBooks, getPopularCourses,
  getRecentAdminActivity, getRevenueSeries, getRecentRegistrations, getLearningActivity,
} from '@/lib/analytics'

export const metadata: Metadata = { title: 'Overview — SavvyPro Admin' }
export const dynamic = 'force-dynamic'

const iconMap = { Users, UserCheck, GraduationCap, BookOpenText, CircleDollarSign, ShoppingCart, ClipboardCheck, FileText }

function StatCard({ label, value, hint, icon, href, tone = 'indigo' }: {
  label: string; value: string | number; hint?: string; icon: keyof typeof iconMap
  href?: string; tone?: 'indigo' | 'emerald' | 'amber' | 'sky' | 'rose'
}) {
  const Icon = iconMap[icon]
  const tones = {
    indigo: 'bg-indigo-50 text-indigo-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    sky: 'bg-sky-50 text-sky-600',
    rose: 'bg-rose-50 text-rose-600',
  }
  const body = (
    <div className="group h-full rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-[0_10px_30px_rgba(15,23,42,0.08)]">
      <div className="flex items-start justify-between gap-2">
        <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${tones[tone]}`}><Icon size={17} /></span>
        {href ? <ArrowUpRight size={15} className="text-slate-300 transition-colors group-hover:text-indigo-500" /> : null}
      </div>
      <p className="mt-4 text-[12px] font-medium text-slate-500">{label}</p>
      <p className="mt-1 font-heading text-2xl font-bold tracking-tight text-slate-900">{value}</p>
      {hint ? <p className="mt-1 text-[11px] text-slate-400">{hint}</p> : null}
    </div>
  )
  return href ? <Link href={href} className="no-underline">{body}</Link> : body
}

function SectionCard({ title, subtitle, action, children }: {
  title: string; subtitle?: string; action?: { label: string; href: string }; children: React.ReactNode
}) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div>
          <h2 className="font-heading text-[15px] font-semibold text-slate-900">{title}</h2>
          {subtitle ? <p className="mt-0.5 text-[12px] text-slate-500">{subtitle}</p> : null}
        </div>
        {action ? <Link href={action.href} className="text-[12px] font-medium text-indigo-600 no-underline hover:text-indigo-800">{action.label} →</Link> : null}
      </div>
      <div className="p-5">{children}</div>
    </section>
  )
}

function BarChart({ points, valueKey }: { points: { day: string; [key: string]: any }[]; valueKey: string }) {
  const max = Math.max(1, ...points.map((p) => Number(p[valueKey]) || 0))
  if (!points.length) {
    return <div className="flex h-44 items-center justify-center rounded-lg bg-slate-50 text-[13px] text-slate-400">No activity in this period yet.</div>
  }
  return (
    <div className="flex h-44 items-end gap-1.5" role="img" aria-label={`${valueKey} over the last 14 days`}>
      {points.map((p) => {
        const value = Number(p[valueKey]) || 0
        return (
          <div key={p.day} className="group relative flex h-full flex-1 flex-col justify-end">
            <div
              className="min-h-[3px] rounded-t bg-gradient-to-t from-indigo-500 to-indigo-300 transition-all group-hover:from-indigo-600 group-hover:to-indigo-400"
              style={{ height: `${Math.max(3, (value / max) * 100)}%` }}
              title={`${p.day}: ${value}`}
            />
          </div>
        )
      })}
    </div>
  )
}

export default async function AdminOverviewPage() {
  const admin = await getAdminIdentity()
  const [stats, orders, popularBooks, popularCourses, activity, revenue, registrations, learning] = await Promise.all([
    getDashboardStats(), getRecentOrders(), getPopularBooks(), getPopularCourses(),
    getRecentAdminActivity(), getRevenueSeries(), getRecentRegistrations(), getLearningActivity(),
  ])

  const revenueLabel = `${(stats.payments.revenueCents / 100).toFixed(2)}`

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-indigo-600">Control center</p>
          <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">Good to see you, {admin?.role?.replace(/_/g, ' ') ?? 'administrator'}.</h1>
          <p className="mt-1 text-sm text-slate-500">Live figures from your platform database — updated on every request.</p>
        </div>
        <Link href="/api/admin/analytics" className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-[12px] font-medium text-slate-600 no-underline hover:bg-slate-50">Export analytics JSON</Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total students" value={stats.users.total} hint={`${stats.users.newLast30Days} new in 30 days`} icon="Users" href="/admin/users" />
        <StatCard label="Active learners" value={stats.users.activeStudents} hint="enrolled, subscribed or progressing" icon="UserCheck" tone="emerald" />
        <StatCard label="Published courses" value={stats.courses.published} hint={`${stats.courses.draft} drafts · ${stats.courses.total} total`} icon="GraduationCap" href="/admin/courses" tone="sky" />
        <StatCard label="Published books" value={stats.books.published} hint={`${stats.books.draft} drafts · ${stats.books.total} total`} icon="BookOpenText" href="/admin/books" tone="amber" />
        <StatCard label="Revenue" value={revenueLabel} hint="confirmed paid orders" icon="CircleDollarSign" href="/admin/orders" tone="emerald" />
        <StatCard label="Orders" value={stats.payments.successful} hint={`${stats.payments.pending} pending · ${stats.payments.refunded} refunded`} icon="ShoppingCart" href="/admin/orders" tone="sky" />
        <StatCard label="Active enrolments" value={stats.learning.activeEnrollments} hint={`${stats.learning.lessonCompletions} lesson completions`} icon="ClipboardCheck" tone="indigo" />
        <StatCard label="Published articles" value={stats.content.publishedPosts} hint={`${stats.content.mediaAssets} media assets`} icon="FileText" href="/admin/posts" tone="rose" />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <SectionCard title="Revenue" subtitle="Paid orders over the last 14 days" action={{ label: 'All orders', href: '/admin/orders' }}>
          <BarChart points={revenue} valueKey="total" />
          <div className="mt-3 flex items-center gap-2 text-[12px] text-slate-500">
            <TrendingUp size={14} className="text-emerald-500" /> {revenue.reduce((sum, r) => sum + Number(r.total || 0), 0).toFixed(2)} in this window
          </div>
        </SectionCard>
        <SectionCard title="Learning activity" subtitle="New enrolments and lesson completions">
          <BarChart points={learning} valueKey="enrollments" />
          <div className="mt-3 text-[12px] text-slate-500">{learning.reduce((sum, r) => sum + Number(r.enrollments || 0), 0)} new enrolments in this window</div>
        </SectionCard>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <SectionCard title="Recent registrations" subtitle="Newest accounts" action={{ label: 'Students', href: '/admin/users' }}>
          {registrations.length ? (
            <ul className="m-0 list-none space-y-3 p-0">
              {registrations.map((reg) => (
                <li key={reg.id} className="flex items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[11px] font-semibold text-slate-600">{(reg.full_name || reg.email || '?').slice(0, 2).toUpperCase()}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium text-slate-800">{reg.full_name || 'Unnamed student'}</span>
                    <span className="block truncate text-[11px] text-slate-400">{reg.email}</span>
                  </span>
                  <span className="shrink-0 text-[11px] text-slate-400">{new Date(reg.created_at).toLocaleDateString()}</span>
                </li>
              ))}
            </ul>
          ) : <p className="text-[13px] text-slate-400">No registrations yet.</p>}
        </SectionCard>

        <SectionCard title="Recent transactions" subtitle="Latest orders" action={{ label: 'Orders', href: '/admin/orders' }}>
          {orders.length ? (
            <ul className="m-0 list-none space-y-3 p-0">
              {orders.map((order) => (
                <li key={order.id} className="flex items-center justify-between gap-3 text-[13px]">
                  <span className="min-w-0">
                    <span className="block font-mono text-[11px] text-slate-500">{order.id.slice(0, 14)}</span>
                    <span className={`mt-0.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-medium capitalize ${order.status === 'paid' ? 'bg-emerald-50 text-emerald-700' : order.status === 'pending' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600'}`}>{order.status}</span>
                  </span>
                  <span className="shrink-0 font-semibold text-slate-800">{(order.total / 100).toFixed(2)} {order.currency.toUpperCase()}</span>
                </li>
              ))}
            </ul>
          ) : <p className="text-[13px] text-slate-400">No orders yet.</p>}
        </SectionCard>

        <SectionCard title="Audit trail" subtitle="Recent administrative actions" action={{ label: 'Full log', href: '/admin/audit' }}>
          {activity.length ? (
            <ul className="m-0 list-none space-y-3 p-0">
              {activity.map((item, i) => (
                <li key={i} className="border-l-2 border-indigo-200 pl-3 text-[12px]">
                  <span className="font-medium text-slate-800">{item.action}</span>
                  <span className="text-slate-400"> · {item.entity_type}</span>
                  <span className="block text-[11px] text-slate-400">{new Date(item.created_at).toLocaleString()}</span>
                </li>
              ))}
            </ul>
          ) : <p className="text-[13px] text-slate-400">No administrative activity recorded yet.</p>}
        </SectionCard>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <SectionCard title="Popular courses" subtitle="By enrolment count" action={{ label: 'Manage', href: '/admin/courses' }}>
          {popularCourses.length ? (
            <ol className="m-0 list-none space-y-2 p-0">
              {popularCourses.map((course, i) => (
                <li key={course.id} className="flex items-center gap-3 text-[13px]">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-slate-100 text-[11px] font-semibold text-slate-500">{i + 1}</span>
                  <span className="flex-1 truncate text-slate-700">{course.title}</span>
                  <span className="shrink-0 font-semibold text-slate-900">{course.count}</span>
                </li>
              ))}
            </ol>
          ) : <p className="text-[13px] text-slate-400">No enrolment data yet.</p>}
        </SectionCard>
        <SectionCard title="Popular books" subtitle="By access grants" action={{ label: 'Manage', href: '/admin/books' }}>
          {popularBooks.length ? (
            <ol className="m-0 list-none space-y-2 p-0">
              {popularBooks.map((book, i) => (
                <li key={book.id} className="flex items-center gap-3 text-[13px]">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-slate-100 text-[11px] font-semibold text-slate-500">{i + 1}</span>
                  <span className="flex-1 truncate text-slate-700">{book.title}</span>
                  <span className="shrink-0 font-semibold text-slate-900">{book.count}</span>
                </li>
              ))}
            </ol>
          ) : <p className="text-[13px] text-slate-400">No reading data yet.</p>}
        </SectionCard>
      </div>
    </div>
  )
}
