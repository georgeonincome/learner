import type { Metadata } from 'next'
import { getDashboardStats, getRevenueSeries, getLearningActivity, getPopularCourses, getPopularBooks } from '@/lib/analytics'

export const metadata: Metadata = { title: 'Analytics — SavvyPro Admin' }
export const dynamic = 'force-dynamic'

/** Analytics is a read-only view of the same live queries used by the overview. */
export default async function AnalyticsPage() {
  const [stats, revenue, learning, courses, books] = await Promise.all([
    getDashboardStats(), getRevenueSeries(30), getLearningActivity(30), getPopularCourses(10), getPopularBooks(10),
  ])

  const totalRevenue = revenue.reduce((sum, r) => sum + Number(r.total || 0), 0)
  const totalOrders = revenue.reduce((sum, r) => sum + Number(r.orders || 0), 0)
  const maxRevenue = Math.max(1, ...revenue.map((r) => Number(r.total) || 0))

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-indigo-600">Insights</p>
        <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight text-slate-900">Analytics</h1>
        <p className="mt-1 text-sm text-slate-500">Thirty-day view of revenue, enrolments and catalogue performance.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Revenue (30d)', value: totalRevenue.toFixed(2) },
          { label: 'Paid orders (30d)', value: totalOrders },
          { label: 'Active students', value: stats.users.activeStudents },
          { label: 'Lesson completions', value: stats.learning.lessonCompletions },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-[12px] text-slate-500">{item.label}</p>
            <p className="mt-1 font-heading text-2xl font-bold text-slate-900">{item.value}</p>
          </div>
        ))}
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-heading text-[15px] font-semibold text-slate-900">Pricing mix</h2>
        <p className="mt-1 text-[13px] text-slate-500">Catalogue items by pricing mode (live from the prices table).</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            { label: 'Paid', value: stats.pricing.paid, color: 'bg-indigo-500' },
            { label: 'Free', value: stats.pricing.free, color: 'bg-emerald-500' },
            { label: 'Pay what you want', value: stats.pricing.pwyp, color: 'bg-pink-500' },
          ].map((m) => (
            <div key={m.label} className="flex items-center gap-3 rounded-lg border border-slate-100 p-3">
              <span className={`h-3 w-3 rounded-full ${m.color}`} />
              <div><p className="text-[12px] text-slate-500">{m.label}</p><p className="font-heading text-lg font-bold text-slate-900">{m.value}</p></div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="font-heading text-[15px] font-semibold text-slate-900">Daily revenue</h2>
        <div className="mt-5 flex h-56 items-end gap-1">
          {revenue.length ? revenue.map((point) => (
            <div key={point.day} className="group relative flex h-full flex-1 flex-col justify-end" title={`${point.day}: ${point.total}`}>
              <div className="min-h-[3px] rounded-t bg-indigo-500/80 hover:bg-indigo-600" style={{ height: `${Math.max(3, (Number(point.total) / maxRevenue) * 100)}%` }} />
            </div>
          )) : <p className="m-auto text-[13px] text-slate-400">No paid orders in this window.</p>}
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-heading text-[15px] font-semibold text-slate-900">Top courses</h2>
          <table className="mt-4 w-full text-left text-[13px]">
            <thead className="text-[11px] uppercase text-slate-400"><tr><th className="pb-2">Course</th><th className="pb-2 text-right">Enrolments</th></tr></thead>
            <tbody>
              {courses.map((c) => <tr key={c.id} className="border-t border-slate-100"><td className="py-2 text-slate-700">{c.title}</td><td className="py-2 text-right font-semibold text-slate-900">{c.count}</td></tr>)}
            </tbody>
          </table>
        </section>
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-heading text-[15px] font-semibold text-slate-900">Top books</h2>
          <table className="mt-4 w-full text-left text-[13px]">
            <thead className="text-[11px] uppercase text-slate-400"><tr><th className="pb-2">Book</th><th className="pb-2 text-right">Grants</th></tr></thead>
            <tbody>
              {books.map((b) => <tr key={b.id} className="border-t border-slate-100"><td className="py-2 text-slate-700">{b.title}</td><td className="py-2 text-right font-semibold text-slate-900">{b.count}</td></tr>)}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  )
}
