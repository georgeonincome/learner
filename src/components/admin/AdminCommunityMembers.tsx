'use client'

import { useCallback, useEffect, useState } from 'react'

interface Member {
  id: string
  auth_user_id: string
  space_id: number
  role: string
  status: string
  joined_at: string
  email?: string
  full_name?: string
  display_name?: string
}

/** Admin roster for a community space: view, activate/deactivate, remove. */
export function AdminCommunityMembers() {
  const [spaces, setSpaces] = useState<{ id: number; name: string }[]>([])
  const [spaceId, setSpaceId] = useState('')
  const [members, setMembers] = useState<Member[]>([])
  const [activeCount, setActiveCount] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    void fetch('/api/admin/cms/community_spaces?drafts=1', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((j) => setSpaces((j.items ?? []).map((s: any) => ({ id: s.id, name: s.name }))))
      .catch(() => setSpaces([]))
  }, [])

  const load = useCallback(async () => {
    if (!spaceId) return
    setLoading(true); setError('')
    const res = await fetch(`/api/community/members/${encodeURIComponent(spaceId)}`, { cache: 'no-store' })
    if (!res.ok) {
      setError((await res.json().catch(() => ({}))).error ?? 'Could not load members.')
      setMembers([])
    } else {
      const j = await res.json()
      setMembers(j.members ?? [])
      setActiveCount(Number(j.activeCount ?? 0))
    }
    setLoading(false)
  }, [spaceId])

  useEffect(() => { void load() }, [load])

  async function patch(member: Member, body: Record<string, string>) {
    const res = await fetch(`/api/community/members/${encodeURIComponent(spaceId)}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ authUserId: member.auth_user_id, ...body }),
    })
    if (!res.ok) setError((await res.json().catch(() => ({}))).error ?? 'Update failed.')
    else await load()
  }

  async function remove(member: Member) {
    if (!confirm(`Remove ${member.email || member.auth_user_id} from this group?`)) return
    const res = await fetch(`/api/community/members/${encodeURIComponent(spaceId)}?authUserId=${encodeURIComponent(member.auth_user_id)}`, { method: 'DELETE' })
    if (!res.ok) setError((await res.json().catch(() => ({}))).error ?? 'Removal failed.')
    else await load()
  }

  return (
    <section className="mt-8 rounded-[10px] border border-[var(--color-border-card)] bg-[var(--color-bg-surface)] p-6">
      <h3 className="mb-4 font-heading text-lg font-bold text-[var(--color-text-primary)]">Group members</h3>
      <select value={spaceId} onChange={(e) => setSpaceId(e.target.value)} aria-label="Select group" className="mb-4 w-full max-w-sm rounded-[8px] border border-[var(--color-border-card)] bg-white px-3 py-2 text-sm text-[var(--color-text-on-light)]">
        <option value="">Select a group…</option>
        {spaces.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
      </select>
      {error ? <p role="alert" className="mb-3 text-xs text-[var(--color-danger)]">{error}</p> : null}
      {!spaceId ? <p className="text-sm text-[var(--color-text-muted)]">Choose a group to manage its members.</p>
        : loading ? <p className="text-sm text-[var(--color-text-muted)]">Loading members…</p>
          : (
            <>
              <p className="mb-3 text-xs text-[var(--color-text-muted)]">{activeCount} active member{activeCount === 1 ? '' : 's'}</p>
              {members.length === 0 ? <p className="text-sm text-[var(--color-text-muted)]">No members yet.</p> : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-[var(--color-border-card)] text-[var(--color-text-muted)]">
                      <tr><th className="py-2 pr-3">Member</th><th className="py-2 pr-3">Role</th><th className="py-2 pr-3">Status</th><th className="py-2 pr-3">Joined</th><th /></tr>
                    </thead>
                    <tbody>
                      {members.map((m) => (
                        <tr key={m.id} className="border-b border-[var(--color-border-card)]">
                          <td className="py-2 pr-3 text-[var(--color-text-primary)]">{m.full_name || m.display_name || m.email || m.auth_user_id}</td>
                          <td className="py-2 pr-3 text-[var(--color-text-muted)]">{m.role}</td>
                          <td className="py-2 pr-3 text-[var(--color-text-muted)]">{m.status}</td>
                          <td className="py-2 pr-3 text-[var(--color-text-muted)]">{new Date(m.joined_at).toLocaleDateString()}</td>
                          <td className="py-2 text-right">
                            <div className="flex flex-wrap justify-end gap-2">
                              <button type="button" onClick={() => patch(m, { status: m.status === 'active' ? 'inactive' : 'active' })} className="rounded border border-[var(--color-border-card)] px-2 py-1 text-xs text-[var(--color-text-primary)]">
                                {m.status === 'active' ? 'Deactivate' : 'Activate'}
                              </button>
                              <button type="button" onClick={() => remove(m)} className="rounded border border-[var(--color-danger)]/40 px-2 py-1 text-xs text-[var(--color-danger)]">Remove</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
    </section>
  )
}
