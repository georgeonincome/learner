import { query } from '@/lib/turso'
import { BookingForm } from '@/components/forms/BookingForm'
import { DashboardShell } from '../_components/DashboardShell'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Book a session — SavvyPro' }

export default async function AppointmentsPage() {
  const services = await query<{ id: number; slug: string; name: string; description: string }>(
    "SELECT id, slug, name, description FROM appointment_services WHERE status = 'published' ORDER BY id LIMIT 1",
  ).catch(() => [])
  const service = services[0] ?? { id: 1, slug: 'private-1-on-1-consultation', name: 'Private 1-on-1 Consultation', description: '' }

  return (
    <DashboardShell active={null} contentClassName="p-7">
      <h1 className="mb-2 text-[22px] font-bold text-[#111]">Book a 1-on-1 session</h1>
      <p className="mb-6 text-[13px] text-[#6b7280]">{service.description || 'Pick a time that works for you.'}</p>
      <div className="max-w-3xl rounded-[10px] border border-[#e6e6e6] bg-white p-6">
        <BookingForm staffId={String(service.id)} serviceName={service.name} />
      </div>
    </DashboardShell>
  )
}
