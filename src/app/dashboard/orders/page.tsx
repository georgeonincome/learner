import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getCurrentUserId } from '@/lib/session'
import { query } from '@/lib/turso'
import { DashboardShell } from '../_components/DashboardShell'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'My orders — SavvyPro' }

export default async function OrdersPage() {
  const uid = await getCurrentUserId()
  if (!uid) redirect('/signin?callbackUrl=/dashboard/orders')
  const orders = await query<{
    id: string; status: string; total: number; currency: string
    created_at: string; entity_type: string | null; entity_id: number | null
  }>(
    `SELECT id, status, total, currency, created_at, entity_type, entity_id
       FROM orders WHERE auth_user_id = ? ORDER BY created_at DESC LIMIT 100`, [uid],
  )

  return (
    <DashboardShell active={null} contentClassName="p-7">
      <h1 className="mb-6 text-[22px] font-bold text-[#111]">My orders</h1>
      {orders.length === 0 ? (
        <div className="rounded-[10px] border border-[#e6e6e6] p-10 text-center">
          <p className="text-[13px] text-[#6b7280]">You have no orders yet.</p>
          <Link href="/courses" className="no-underline mt-4 inline-block text-[13px] text-[#6662ff]">Browse courses</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <div key={o.id} className="flex items-center justify-between rounded-[10px] border border-[#e6e6e6] bg-white p-4">
              <div>
                <p className="text-[14px] font-medium text-[var(--color-text-on-light)]">{o.entity_type} #{o.entity_id}</p>
                <p className="text-[12px] text-[#9ca3af]">{new Date(o.created_at).toLocaleString()} · {o.id}</p>
              </div>
              <div className="text-right">
                <p className="text-[14px] font-semibold text-[var(--color-text-on-light)]">{o.currency.toUpperCase()} {(o.total / 100).toFixed(2)}</p>
                <p className="text-[12px] capitalize text-[#9ca3af]">{o.status}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardShell>
  )
}
