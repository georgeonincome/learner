'use client'

import { useCallback, useEffect, useState } from 'react'

interface Notification {
  id: string
  type: string
  title: string
  body: string
  data: string
  read_at: string | null
  created_at: string
}

export function NotificationsInbox() {
  const [items, setItems] = useState<Notification[]>([])
  const [unread, setUnread] = useState(0)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    const res = await fetch('/api/notifications')
    if (res.ok) {
      const data = await res.json()
      setItems(data.items ?? [])
      setUnread(Number(data.unread ?? 0))
    }
    setLoading(false)
  }, [])

  useEffect(() => { void load() }, [load])

  async function markRead(id: string) {
    const res = await fetch(`/api/notifications/${id}`, { method: 'PATCH' })
    if (res.ok) await load()
  }

  async function markAll() {
    const res = await fetch('/api/notifications', { method: 'PATCH' })
    if (res.ok) await load()
  }

  return (
    <div>
      <div className="flex items-center justify-between border-b border-[#e6e6e6] px-6 py-5">
        <div>
          <h2 className="text-xl font-bold text-[#111]">Notifications</h2>
          <p className="text-sm text-[#4b5563]">{unread} unread</p>
        </div>
        {unread > 0 ? (
          <button type="button" onClick={markAll} className="rounded-md bg-[#6662ff] px-4 py-2 text-sm font-semibold text-white">
            Mark all as read
          </button>
        ) : null}
      </div>
      <div className="divide-y divide-[#eee] px-6 py-2">
        {loading ? <p className="py-8 text-center text-sm text-[#6b7280]">Loading…</p> : null}
        {!loading && !items.length ? <p className="py-8 text-center text-sm text-[#6b7280]">You have no notifications yet.</p> : null}
        {items.map((n) => (
          <div key={n.id} className={`flex items-start gap-3 py-4 ${n.read_at ? 'opacity-60' : ''}`}>
            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ background: n.read_at ? '#cbd5e1' : '#6662ff' }} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#111]">{n.title}</p>
              {n.body ? <p className="mt-1 text-sm text-[#4b5563]">{n.body}</p> : null}
              <p className="mt-1 text-xs text-[#9ca3af]">{n.created_at} · {n.type}</p>
            </div>
            {!n.read_at ? (
              <button type="button" onClick={() => markRead(n.id)} className="shrink-0 text-xs font-medium text-[#6662ff]">Mark read</button>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  )
}
