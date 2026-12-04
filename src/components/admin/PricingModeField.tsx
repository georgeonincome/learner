'use client'

/**
 * Pricing-mode chooser shared by the CMS manager (and usable elsewhere).
 *
 * An administrator picks ONE of three modes for any sellable product:
 *   - paid  → a fixed price
 *   - free  → no payment
 *   - pwyp  → pay what you want (optional suggested amount + minimum floor)
 *
 * The value is persisted to the `prices` table through /api/admin/prices, which
 * remains the single source of truth for checkout.
 */
export type PricingMode = 'paid' | 'free' | 'pwyp'

export interface PricingValue {
  mode: PricingMode
  amount: string
  currency: string
  minPrice: string
  priceId?: number
}

export const EMPTY_PRICING: PricingValue = { mode: 'paid', amount: '', currency: 'USD', minPrice: '0' }

const inputCls = 'w-full rounded-[8px] border border-[var(--color-border-card)] bg-white px-3 py-2 text-sm text-[var(--color-text-on-light)] outline-none focus:border-[var(--color-primary)]'

export function PricingModeFields({ value, onChange }: { value: PricingValue; onChange: (v: PricingValue) => void }) {
  return (
    <div className="md:col-span-2 rounded-[10px] border border-[var(--color-border-card)] bg-[var(--color-bg-surface)] p-4">
      <p className="mb-3 text-sm font-semibold text-[var(--color-text-on-light)]">Pricing</p>
      <div className="grid gap-3 grid-cols-1 sm:grid-cols-3">
        {([
          { mode: 'paid', label: 'Fixed price', hint: 'Buyer pays a set amount' },
          { mode: 'free', label: 'Free', hint: 'No payment required' },
          { mode: 'pwyp', label: 'Pay what you want', hint: 'Buyer chooses the amount' },
        ] as const).map((opt) => (
          <label
            key={opt.mode}
            className={`cursor-pointer rounded-[8px] border px-3 py-2 text-sm transition-colors ${
              value.mode === opt.mode
                ? 'border-[var(--color-primary)] bg-[#efefff] text-[var(--color-text-on-light)]'
                : 'border-[var(--color-border-card)] bg-white text-[var(--color-text-secondary)] hover:border-[var(--color-primary)]'
            }`}
          >
            <input
              type="radio"
              name="pricing-mode"
              className="mr-2 accent-[var(--color-primary)]"
              checked={value.mode === opt.mode}
              onChange={() => onChange({ ...value, mode: opt.mode })}
            />
            <span className="font-medium">{opt.label}</span>
            <span className="mt-0.5 block text-[11px] text-[var(--color-text-muted)]">{opt.hint}</span>
          </label>
        ))}
      </div>

      {value.mode !== 'free' ? (
        <div className="mt-3 grid gap-3 grid-cols-1 sm:grid-cols-3">
          <label className="text-xs text-[var(--color-text-secondary)]">
            {value.mode === 'pwyp' ? 'Suggested amount' : 'Amount'}
            <input type="number" min="0" step="0.01" className={inputCls + ' mt-1'} value={value.amount} onChange={(e) => onChange({ ...value, amount: e.target.value })} />
          </label>
          <label className="text-xs text-[var(--color-text-secondary)]">
            Currency
            <select className={inputCls + ' mt-1'} value={value.currency} onChange={(e) => onChange({ ...value, currency: e.target.value })}>
              <option>USD</option><option>ZMW</option>
            </select>
          </label>
          {value.mode === 'pwyp' ? (
            <label className="text-xs text-[var(--color-text-secondary)]">
              Minimum (0 = any amount)
              <input type="number" min="0" step="0.01" className={inputCls + ' mt-1'} value={value.minPrice} onChange={(e) => onChange({ ...value, minPrice: e.target.value })} />
            </label>
          ) : null}
        </div>
      ) : (
        <p className="mt-3 text-[11px] text-[var(--color-text-muted)]">This product will be granted instantly at no cost — no checkout step.</p>
      )}
    </div>
  )
}

/** Load the current pricing for an entity into a form value. */
export async function loadPricing(entityType: string, entityId: number | string): Promise<PricingValue> {
  try {
    const res = await fetch(`/api/admin/prices?entityType=${encodeURIComponent(entityType)}&entityId=${encodeURIComponent(String(entityId))}`, { cache: 'no-store' })
    const data = await res.json().catch(() => ({}))
    const rows: any[] = data.prices ?? []
    if (!rows.length) return { ...EMPTY_PRICING }
    const row = rows.find((r) => r.is_default) ?? rows[0]
    const mode: PricingMode = row.price_type === 'PWYW' ? 'pwyp' : row.price_type === 'FREE' || Number(row.price) <= 0 ? 'free' : 'paid'
    return {
      mode,
      amount: mode === 'free' ? '' : String(row.price ?? ''),
      currency: row.currency ?? 'USD',
      minPrice: String(row.min_price ?? 0),
      priceId: row.id,
    } as PricingValue
  } catch {
    return { ...EMPTY_PRICING }
  }
}

/** Persist the chosen pricing mode for an entity (upsert the default row). */
export async function syncPricing(entityType: string, entityId: number | string, value: PricingValue): Promise<void> {
  const priceType = value.mode === 'free' ? 'FREE' : value.mode === 'pwyp' ? 'PWYW' : 'ONE_TIME'
  const amount = value.mode === 'free' ? 0 : Number(value.amount || 0)
  const res = await fetch('/api/admin/prices', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...(value.priceId ? { id: value.priceId } : {}),
      entityType, entityId: Number(entityId), currency: value.currency || 'USD',
      price: Number.isFinite(amount) ? amount : 0,
      priceType,
      minPrice: value.mode === 'pwyp' ? Number(value.minPrice || 0) : 0,
      isDefault: 1,
    }),
  })
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.error || 'Could not save pricing.')
  }
}