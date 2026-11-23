'use client'

import { useCallback, useEffect, useState } from 'react'

/** Server-authoritative pricing panel: prices come from /api/admin/prices. */
export function AdminPricesPanel({ entityType }: { entityType: 'course' | 'book' | 'program' | 'membership' | 'product' | 'community' }) {
  const [rows, setRows] = useState<any[]>([])
  const [message, setMessage] = useState('')
  const [form, setForm] = useState({ entityId: '', currency: 'USD', price: '0', priceType: 'ONE_TIME' })

  const load = useCallback(async () => {
    const res = await fetch(`/api/admin/prices?entityType=${entityType}`, { cache: 'no-store' })
    const data = await res.json()
    setRows(data.prices ?? [])
  }, [entityType])

  useEffect(() => { void load() }, [load])

  async function save(e: React.FormEvent) {
    e.preventDefault()
    const res = await fetch('/api/admin/prices', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        entityType, entityId: Number(form.entityId), currency: form.currency,
        price: Number(form.price), priceType: form.priceType, isDefault: 1,
      }),
    })
    const data = await res.json()
    setMessage(res.ok ? 'Price saved.' : (data.error ?? 'Save failed.'))
    if (res.ok) { setForm({ ...form, entityId: '', price: '0' }); await load() }
  }

  async function remove(id: number) {
    const res = await fetch(`/api/admin/prices?id=${id}`, { method: 'DELETE' })
    setMessage(res.ok ? 'Price removed.' : 'Could not remove price.')
    if (res.ok) await load()
  }

  return (
    <div className="mt-8 rounded-[10px] border border-[var(--color-border-card)] bg-[var(--color-bg-surface)] p-6">
      <h3 className="mb-4 font-heading text-lg font-bold text-[var(--color-text-primary)]">Pricing ({entityType})</h3>
      <form onSubmit={save} className="mb-4 flex flex-wrap items-end gap-2">
        <label className="text-xs text-[var(--color-text-secondary)]">Content ID
          <input required inputMode="numeric" className="ml-2 rounded border border-[var(--color-border-card)] bg-background px-2 py-1 text-sm" value={form.entityId} onChange={(e) => setForm({ ...form, entityId: e.target.value })} />
        </label>
        <label className="text-xs text-[var(--color-text-secondary)]">Currency
          <select className="ml-2 rounded border border-[var(--color-border-card)] bg-background px-2 py-1 text-sm" value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })}>
            <option>USD</option><option>ZMW</option>
          </select>
        </label>
        <label className="text-xs text-[var(--color-text-secondary)]">Amount
          <input required type="number" min="0" step="0.01" className="ml-2 w-24 rounded border border-[var(--color-border-card)] bg-background px-2 py-1 text-sm" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
        </label>
        <label className="text-xs text-[var(--color-text-secondary)]">Type
          <select className="ml-2 rounded border border-[var(--color-border-card)] bg-background px-2 py-1 text-sm" value={form.priceType} onChange={(e) => setForm({ ...form, priceType: e.target.value })}>
            <option>ONE_TIME</option><option>FREE</option><option>RECURRING</option>
          </select>
        </label>
        <button type="submit" className="rounded bg-primary px-3 py-1.5 text-sm font-semibold text-white">Save price</button>
      </form>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border-card text-[var(--color-text-muted)]"><tr><th className="py-1 pr-3">Entity</th><th className="py-1 pr-3">Currency</th><th className="py-1 pr-3">Amount</th><th className="py-1 pr-3">Type</th><th /></tr></thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id} className="border-b border-border-card">
                <td className="py-1 pr-3">#{p.entity_id}</td><td className="py-1 pr-3">{p.currency}</td>
                <td className="py-1 pr-3">{Number(p.price).toFixed(2)}</td><td className="py-1 pr-3">{p.price_type}</td>
                <td><button type="button" onClick={() => remove(p.id)} className="text-xs text-red-500">Remove</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {message ? <p className="mt-2 text-xs text-primary" role="status">{message}</p> : null}
    </div>
  )
}
