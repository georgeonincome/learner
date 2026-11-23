'use client'

import { useCallback, useEffect, useState } from 'react'

/** Manual entitlement grants for one user — used by the admin student view. */
export function AdminAccessPanel({ uid }: { uid: string }) {
  const [items, setItems] = useState<any[]>([])
  const [type, setType] = useState('course')
  const [id, setId] = useState('')
  const [message, setMessage] = useState('')

  const load = useCallback(async () => {
    const res = await fetch(`/api/admin/entitlements?uid=${encodeURIComponent(uid)}`, { cache: 'no-store' })
    const data = await res.json()
    setItems(data.items ?? [])
  }, [uid])

  useEffect(() => { void load() }, [load])

  async function grant() {
    if (!id) return
    const res = await fetch('/api/admin/entitlements', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ uid, entityType: type, entityId: Number(id), source: 'manual' }),
    })
    setMessage(res.ok ? 'Access granted.' : 'Could not grant access.')
    if (res.ok) { setId(''); await load() }
  }

  async function revoke(item: any) {
    const params = new URLSearchParams({ uid, entityType: item.entity_type, entityId: String(item.entity_id) })
    const res = await fetch(`/api/admin/entitlements?${params}`, { method: 'DELETE' })
    setMessage(res.ok ? 'Access revoked.' : 'Could not revoke access.')
    if (res.ok) await load()
  }

  return (
    <div className="mt-2 rounded border border-border-card p-3">
      <p className="mb-2 text-xs font-semibold text-text-secondary-on-light">Access grants</p>
      <div className="flex flex-wrap items-center gap-2">
        <select value={type} onChange={(e) => setType(e.target.value)} className="rounded border border-border-card bg-surface px-2 py-1 text-xs text-text-primary">
          <option value="course">Course</option><option value="book">Book</option>
          <option value="program">Program</option><option value="product">Product</option>
          <option value="membership">Membership</option>
          <option value="community">Community group</option>
        </select>
        <input value={id} onChange={(e) => setId(e.target.value)} inputMode="numeric" placeholder="Content ID"
          className="w-28 rounded border border-border-card bg-surface px-2 py-1 text-xs text-text-primary" />
        <button type="button" onClick={grant} className="rounded bg-primary px-2 py-1 text-xs font-semibold text-white">Grant</button>
      </div>
      {items.length ? (
        <ul className="mt-2 space-y-1">
          {items.map((item) => (
            <li key={item.id} className="flex items-center justify-between text-xs text-text-secondary-on-light">
              <span>{item.entity_type} #{item.entity_id} · {item.status}</span>
              <button type="button" onClick={() => revoke(item)} className="text-red-500">Revoke</button>
            </li>
          ))}
        </ul>
      ) : <p className="mt-2 text-xs text-text-secondary-on-light">No manual grants.</p>}
      {message ? <p className="mt-1 text-xs text-primary" role="status">{message}</p> : null}
    </div>
  )
}
