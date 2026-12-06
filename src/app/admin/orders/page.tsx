'use client'

import { useCallback, useEffect, useState } from 'react'
import { Card } from '@/components/ui/Card'
import { formatPrice } from '@/lib/catalog'

interface Order {
  id: string
  auth_user_id: string
  user_email: string | null
  user_name: string | null
  status: string
  total: number
  currency: string
  created_at: string
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [total, setTotal] = useState(0)
  const [pages, setPages] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  // Administrator-configured default currency, used only as a display fallback
  // when an order row has no currency recorded. Authoritative order currency wins.
  const [defaultCurrency, setDefaultCurrency] = useState('USD')
  const [status, setStatus] = useState('')
  const [q, setQ] = useState('')

  useEffect(() => {
    fetch('/api/admin/settings', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { settings?: { currency?: string } } | null) => {
        if (data?.settings?.currency) setDefaultCurrency(data.settings.currency)
      })
      .catch(() => {})
  }, [])

  const load = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const res = await fetch(`/api/orders?page=${page}&pageSize=${pageSize}${status ? `&status=${status}` : ''}${q ? `&q=${encodeURIComponent(q)}` : ''}`, { cache: 'no-store' })
      const data = await res.json()
      if (res.status === 403) {
        setError('You do not have permission to view orders.')
        setOrders([]); setTotal(0); setPages(0)
      } else if (!res.ok) {
        setError(data.error ?? 'Could not load orders.')
        setOrders([]); setTotal(0); setPages(0)
      } else {
        setOrders(data.orders ?? [])
        setTotal(Number(data.total ?? 0))
        setPages(Number(data.pages ?? 0))
      }
    } catch {
      setError('Network error while loading orders.')
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, status, q])

  useEffect(() => { void load() }, [load])

  return (
    <div>
      <h2 className="font-heading font-bold text-2xl text-text-primary mb-6">Orders</h2>
      <Card className="p-5">
        <h3 className="font-heading font-bold text-text-primary mb-4">Orders ({total})</h3>
        <div className="mb-4 flex flex-wrap gap-2">
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }} className="rounded border border-border-card bg-surface px-2 py-1 text-xs text-text-primary">
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="refunded">Refunded</option>
            <option value="failed">Failed</option>
          </select>
          <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1) }} placeholder="Search customer or order…" className="min-w-[220px] rounded border border-border-card bg-surface px-2 py-1 text-xs text-text-primary" />
        </div>
        {message ? <p role="status" className="mb-3 text-xs text-primary">{message}</p> : null}
        {loading ? (
          <p className="text-text-muted text-sm">Loading…</p>
        ) : error ? (
          <p role="alert" className="text-sm text-red-500">{error}</p>
        ) : orders.length === 0 ? (
          <p className="text-text-muted text-sm">No orders yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-text-muted border-b border-border">
                <tr>
                  <th className="py-2 pr-4">Order</th>
                  <th className="py-2 pr-4">User</th>
                  <th className="py-2 pr-4">Total</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2">Date</th>
                  <th className="py-2" />
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} className="border-b border-border-card">
                    <td className="py-2 pr-4 text-text-primary">{o.id}</td>
                    <td className="py-2 pr-4 text-text-secondary">
                      <span className="block font-medium text-text-primary">{o.user_name || o.user_email || o.auth_user_id}</span>
                      {o.user_email && o.user_name ? <span className="block text-xs text-text-muted">{o.user_email}</span> : null}
                    </td>
                    <td className="py-2 pr-4 text-text-secondary">{formatPrice(o.total / 100, o.currency || defaultCurrency)}</td>
                    <td className="py-2 pr-4 text-primary">{o.status}</td>
                    <td className="py-2 text-text-muted">{new Date(o.created_at).toLocaleDateString()}</td>
                    <td className="py-2 text-right">
                      {o.status === 'paid' ? (
                        <button
                          type="button"
                          onClick={async () => {
                            if (!confirm(`Refund order ${o.id}? Access will be revoked.`)) return
                            const res = await fetch(`/api/admin/orders/${encodeURIComponent(o.id)}/refund`, { method: 'POST' })
                            if (res.ok) {
                              setMessage(`Order ${o.id} refunded.`)
                              setOrders((prev) => prev.map((x) => x.id === o.id ? { ...x, status: 'refunded' } : x))
                            } else {
                              const j = await res.json().catch(() => ({}))
                              setMessage(j.error ?? 'Refund failed.')
                            }
                          }}
                          className="rounded border border-red-500/40 px-2 py-1 text-xs text-red-500"
                        >Refund</button>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!loading && !error ? (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-text-muted">
            <span>Page {page} of {pages || 1} · {total} total</span>
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-1">Per page
                <select value={pageSize} onChange={(e) => setPageSize(Number(e.target.value))} className="rounded border border-border-card bg-surface px-2 py-1 text-xs text-text-primary">
                  {[10, 20, 50].map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </label>
              <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded border border-border-card px-2 py-1 text-xs disabled:opacity-50">Previous</button>
              <button type="button" disabled={page >= pages} onClick={() => setPage((p) => p + 1)} className="rounded border border-border-card px-2 py-1 text-xs disabled:opacity-50">Next</button>
            </div>
          </div>
        ) : null}
      </Card>
    </div>
  )
}
