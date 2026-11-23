import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getCurrentUserId } from '@/lib/session'
import { query } from '@/lib/turso'
import { AppSurface } from '@/components/layout/AppSurface'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const { ref } = await searchParams
  if (!ref) return { title: 'Payment complete — SavvyPro', description: 'Your order has been received.' }
  const label = ref.replace(/[-_]/g, ' ')
  return {
    title: `Payment complete — ${label}`,
    description: `Your ${label} payment has been received. View your SavvyPro order summary.`,
    robots: { index: false },
  }
}

interface Order {
  id: string; status: string; total: number; currency: string
  entity_type: string | null; entity_id: number | null; created_at: string
}

/** Real post-payment summary: never trusts query params for ownership. */
export default async function ThankYouPage({ searchParams }: { searchParams: Promise<{ order?: string; tx_ref?: string; session_id?: string; ref?: string; status?: string }> }) {
  const sp = await searchParams
  const orderRef = sp.order ?? sp.tx_ref ?? sp.session_id ?? ''
  const uid = await getCurrentUserId()
  if (!uid) {
    // Build the callback as a single URL so the nested query string is encoded
    // exactly once (manual double-encoding produced /you-have-paid%3Fref%3D…).
    const callback = new URL('/you-have-paid', 'http://localhost')
    if (sp.ref) callback.searchParams.set('ref', sp.ref)
    const signin = new URL('/signin', 'http://localhost')
    signin.searchParams.set('callbackUrl', `${callback.pathname}${callback.search}`)
    redirect(`${signin.pathname}${signin.search}`)
  }

  let order: Order | null = null
  if (orderRef) {
    const rows = await query<Order>(
      `SELECT id, status, total, currency, entity_type, entity_id, created_at
         FROM orders WHERE (id = ? OR flutterwave_tx_ref = ? OR flutterwave_transaction_id = ?)
         AND auth_user_id = ? LIMIT 1`, [orderRef, orderRef, orderRef, uid],
    )
    order = rows[0] ?? null
  }
  if (!order) {
    const rows = await query<Order>(
      `SELECT id, status, total, currency, entity_type, entity_id, created_at
         FROM orders WHERE auth_user_id = ? ORDER BY created_at DESC LIMIT 1`, [uid],
    )
    order = rows[0] ?? null
  }

  return (
    <AppSurface>
      <main className="py-16 px-4">
        <div className="mx-auto max-w-xl">
          <div className="rounded-2xl border border-[var(--color-border-card)] bg-[var(--color-bg-surface)] p-8 text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-primary-text)] mb-2">
              {order?.status === 'paid' ? 'Payment confirmed' : 'Order received'}
            </p>
            <h1 className="font-heading font-bold text-2xl mb-4 text-[var(--color-text-primary)]">Thank you</h1>
            {order ? (
              <div className="text-sm text-left rounded-xl bg-[var(--color-bg-surface-elevated)] p-4 mb-6 space-y-1">
                <div className="flex justify-between"><span className="text-[var(--color-text-secondary)]">Order</span><span className="text-[var(--color-text-primary)] font-medium">{order.id}</span></div>
                <div className="flex justify-between"><span className="text-[var(--color-text-secondary)]">Item</span><span className="text-[var(--color-text-primary)]">{order.entity_type} #{order.entity_id}</span></div>
                <div className="flex justify-between"><span className="text-[var(--color-text-secondary)]">Amount</span><span className="text-[var(--color-text-primary)] font-semibold">{order.currency.toUpperCase()} {(order.total / 100).toFixed(2)}</span></div>
                <div className="flex justify-between"><span className="text-[var(--color-text-secondary)]">Status</span><span className="text-[var(--color-text-primary)] capitalize">{order.status}</span></div>
              </div>
            ) : (
              <p className="text-sm text-[var(--color-text-secondary)] mb-6">We could not find an order for this session. If you just paid, refresh in a moment.</p>
            )}
            <p className="text-xs text-[var(--color-text-muted)] mb-6">A receipt has been sent to your email address.</p>
            <div className="flex gap-3 justify-center">
              <Link href="/dashboard" className="no-underline rounded-[10px] bg-[var(--color-cta)] px-5 py-2.5 text-sm font-semibold text-[var(--color-cta-text)]">Go to dashboard</Link>
              <Link href="/dashboard/orders" className="no-underline rounded-[10px] border border-[var(--color-border-card)] px-5 py-2.5 text-sm text-[var(--color-text-primary)]">View orders</Link>
            </div>
          </div>
        </div>
      </main>
    </AppSurface>
  )
}
