'use client'

import { useCallback, useEffect, useState } from 'react'
import { Card } from '@/components/ui/Card'
import { AdminAccessPanel } from '@/components/admin/AdminAccessPanel'

interface UserRow {
  id: string
  email?: string
  full_name?: string
  display_name?: string
  role?: string
  account_status?: string
  created_at?: string
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRow[]>([])
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [total, setTotal] = useState(0)
  const [pages, setPages] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [csv, setCsv] = useState('')
  const [importing, setImporting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const res = await fetch(`/api/admin/users?search=${encodeURIComponent(search)}&page=${page}&pageSize=${pageSize}`, { cache: 'no-store' })
      const data = await res.json()
      if (res.status === 403) {
        setError('You do not have permission to view users.')
        setUsers([]); setTotal(0); setPages(0)
      } else if (!res.ok) {
        setError(data.error ?? 'Could not load users.')
        setUsers([]); setTotal(0); setPages(0)
      } else {
        setUsers(data.users ?? [])
        setTotal(Number(data.total ?? 0))
        setPages(Number(data.pages ?? 0))
      }
    } catch {
      setError('Network error while loading users.')
    } finally {
      setLoading(false)
    }
  }, [search, page, pageSize])

  useEffect(() => {
    const t = setTimeout(() => { void load() }, 200)
    return () => clearTimeout(t)
  }, [load])

  // A new search always starts on page 1.
  useEffect(() => { setPage(1) }, [search, pageSize])

  async function importCsv() {
    if (!csv.trim()) return
    setImporting(true)
    const res = await fetch('/api/admin/users/import', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ csv, role: 'student' }),
    })
    const data = await res.json()
    setMessage(res.ok ? `Imported ${data.succeeded} of ${data.total} students (${data.failed} failed).` : (data.error ?? 'Import failed.'))
    setImporting(false)
    if (res.ok) { setCsv(''); setPage(1); await load() }
  }

  async function setStatus(uid: string, status: string) {
    const res = await fetch(`/api/admin/users/${encodeURIComponent(uid)}/status`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    setMessage(res.ok ? `Account ${status}.` : 'Could not update account.')
    await load()
  }

  async function setRole(uid: string, role: string) {
    const res = await fetch(`/api/admin/users/${encodeURIComponent(uid)}/role`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role }),
    })
    setMessage(res.ok ? 'Role updated.' : 'Could not update role.')
    await load()
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-heading font-bold text-2xl text-text-primary">Students & users</h2>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search email, name or uid"
          className="rounded-md border border-border-card bg-surface px-3 py-2 text-sm text-text-primary"
        />
      </div>
      <Card className="p-5 mb-5">
        <h3 className="font-semibold text-text-primary mb-2">Import students from CSV</h3>
        <p className="text-xs text-text-muted mb-2">Columns: email, name, password (optional, min 8 characters). Max 200 rows.</p>
        <textarea
          value={csv}
          onChange={(e) => setCsv(e.target.value)}
          rows={3}
          placeholder={'email,name,password\nstudent@example.com,Example Student,\n'}
          className="w-full rounded-md border border-border-card bg-surface px-3 py-2 text-sm text-text-primary"
        />
        <button type="button" onClick={importCsv} disabled={importing} className="mt-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
          {importing ? 'Importing…' : 'Import'}
        </button>
      </Card>
      <Card className="p-5">
        <h3 className="font-heading font-bold text-text-primary mb-4">Registered users ({total})</h3>
        {loading ? (
          <p className="text-text-muted text-sm">Loading…</p>
        ) : error ? (
          <p role="alert" className="text-sm text-red-500">{error}</p>
        ) : users.length === 0 ? (
          <p className="text-text-muted text-sm">{search ? 'No users match your search.' : 'No users found.'}</p>
        ) : (
          <div className="space-y-2">
            {users.map((u) => (
              <div key={u.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border-card p-3">
                <div className="min-w-0 w-full">
                  <p className="truncate text-sm text-text-primary">{u.full_name || u.display_name || u.email || u.id}</p>
                  <p className="font-mono text-[11px] text-text-muted">{u.email || u.id} · {u.created_at}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`rounded-full px-2 py-0.5 text-[11px] ${u.account_status === 'active' ? 'bg-green-500/15 text-green-500' : 'bg-red-500/15 text-red-500'}`}>
                    {u.account_status ?? 'active'}
                  </span>
                  <select
                    value={u.role ?? 'student'}
                    onChange={(e) => setRole(u.id, e.target.value)}
                    className="rounded border border-border-card bg-surface px-2 py-1 text-xs text-text-primary"
                    aria-label={`Role for ${u.email || u.id}`}
                  >
                    <option value="student">Student</option>
                    <option value="instructor">Instructor</option>
                    <option value="admin">Administrator</option>
                  </select>
                  {u.account_status === 'active' ? (
                    <button type="button" onClick={() => setStatus(u.id, 'suspended')} className="rounded border border-border-card px-2 py-1 text-xs text-text-primary">Suspend</button>
                  ) : (
                    <button type="button" onClick={() => setStatus(u.id, 'active')} className="rounded border border-border-card px-2 py-1 text-xs text-text-primary">Reactivate</button>
                  )}
                  <button type="button" onClick={() => { if (confirm('Delete this account? Entitlements will be revoked.')) setStatus(u.id, 'deleted') }} className="rounded border border-red-500/40 px-2 py-1 text-xs text-red-500">Delete</button>
                </div>
                <details className="w-full">
                  <summary className="cursor-pointer text-xs text-text-secondary">Manage access grants</summary>
                  <AdminAccessPanel uid={u.id} />
                </details>
              </div>
            ))}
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
      {message ? <p className="mt-3 text-sm text-primary" role="status">{message}</p> : null}
    </div>
  )
}
