'use client'

import { useEffect, useState } from 'react'

interface Role { id: number; slug: string; name: string; description: string; is_system: number }
interface Permission { id: number; slug: string; description: string }

export function RolesManager() {
  const [roles, setRoles] = useState<Role[]>([])
  const [permissions, setPermissions] = useState<Permission[]>([])
  const [selected, setSelected] = useState<string>('admin')
  const [granted, setGranted] = useState<string[]>([])
  const [message, setMessage] = useState('')
  const [newRole, setNewRole] = useState({ slug: '', name: '', description: '' })

  async function load() {
    const res = await fetch('/api/admin/roles')
    if (!res.ok) return
    const data = await res.json()
    setRoles(data.roles ?? [])
    setPermissions(data.permissions ?? [])
  }

  useEffect(() => { void load() }, [])

  useEffect(() => {
    if (!selected) return
    void fetch(`/api/admin/roles/${encodeURIComponent(selected)}`)
      .then((r) => r.json())
      .then((d) => setGranted(d.permissions ?? []))
  }, [selected])

  function toggle(slug: string) {
    setGranted((prev) => prev.includes(slug) ? prev.filter((p) => p !== slug) : [...prev, slug])
  }

  async function save() {
    setMessage('Saving…')
    const res = await fetch(`/api/admin/roles/${encodeURIComponent(selected)}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ permissions: granted }),
    })
    setMessage(res.ok ? 'Permissions saved.' : 'Could not save permissions.')
  }

  async function create() {
    if (!newRole.slug || !newRole.name) return
    const res = await fetch('/api/admin/roles', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(newRole),
    })
    if (res.ok) { setNewRole({ slug: '', name: '', description: '' }); setMessage('Role created.'); await load() }
    else setMessage('Could not create role.')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {roles.map((r) => (
          <button key={r.slug} type="button" onClick={() => setSelected(r.slug)}
            className={`rounded-full px-4 py-1.5 text-sm ${selected === r.slug ? 'bg-primary text-white' : 'bg-surface text-text-secondary'}`}>
            {r.name}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-border-card p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-semibold text-text-primary">{roles.find((r) => r.slug === selected)?.name ?? selected}</h3>
            <p className="text-xs text-text-muted">{roles.find((r) => r.slug === selected)?.description}</p>
          </div>
          <button type="button" onClick={save} className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white">Save permissions</button>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {permissions.map((p) => (
            <label key={p.slug} className="flex items-start gap-2 rounded-lg bg-surface p-2.5 text-sm text-text-secondary">
              <input type="checkbox" checked={granted.includes(p.slug)} onChange={() => toggle(p.slug)} className="mt-0.5" />
              <span><span className="font-mono text-xs text-text-primary">{p.slug}</span><br />{p.description}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-border-card p-5">
        <h3 className="font-semibold text-text-primary mb-3">Create a custom role</h3>
        <div className="flex flex-wrap gap-2">
          <input value={newRole.slug} onChange={(e) => setNewRole({ ...newRole, slug: e.target.value })} placeholder="slug" className="rounded-md border border-border-card bg-surface px-3 py-2 text-sm text-text-primary" />
          <input value={newRole.name} onChange={(e) => setNewRole({ ...newRole, name: e.target.value })} placeholder="Name" className="rounded-md border border-border-card bg-surface px-3 py-2 text-sm text-text-primary" />
          <input value={newRole.description} onChange={(e) => setNewRole({ ...newRole, description: e.target.value })} placeholder="Description" className="rounded-md border border-border-card bg-surface px-3 py-2 text-sm text-text-primary" />
          <button type="button" onClick={create} className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white">Create role</button>
        </div>
      </div>
      {message ? <p className="text-sm text-primary" role="status">{message}</p> : null}
    </div>
  )
}
