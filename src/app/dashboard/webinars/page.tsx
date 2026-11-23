import { query } from '@/lib/turso'
import { WebinarRegistrationForm } from '@/components/forms/WebinarRegistrationForm'
import { DashboardShell } from '../_components/DashboardShell'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Webinars — SavvyPro' }

export default async function WebinarsPage() {
  const webinars = await query<{ id: number; title: string; description: string; slug: string }>(
    "SELECT id, title, description, slug FROM webinars WHERE status = 'published' ORDER BY id LIMIT 10",
  ).catch(() => [])

  return (
    <DashboardShell active={null} contentClassName="p-7">
      <h1 className="mb-6 text-[22px] font-bold text-[#111]">Upcoming webinars</h1>
      <div className="space-y-6">
        {webinars.length === 0 ? (
          <p className="text-[13px] text-[#6b7280]">No webinars are scheduled right now.</p>
        ) : webinars.map((w) => (
          <div key={w.id} className="rounded-[10px] border border-[#e6e6e6] bg-white p-6">
            <h2 className="mb-1 text-[16px] font-bold text-[#111]">{w.title}</h2>
            <p className="mb-4 text-[13px] text-[#6b7280]">{w.description}</p>
            <WebinarRegistrationForm webinarId={String(w.id)} />
          </div>
        ))}
      </div>
    </DashboardShell>
  )
}
