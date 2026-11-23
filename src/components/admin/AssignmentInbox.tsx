'use client'

import { useCallback, useEffect, useState } from 'react'

interface Submission {
  id: string
  uid: string
  lesson_id: number
  file_media_id: string | null
  text: string
  grade: number | null
  feedback: string
  status: string
  released: number
  resubmit_count: number
  attempt: number
  graded_by: string | null
  graded_at: string | null
  created_at: string
  updated_at: string | null
  lesson_title: string | null
  course_id: number | null
  course_title: string | null
  student_name: string | null
  student_display_name: string | null
  student_email: string | null
}

interface ListResponse {
  items: Submission[]
  total: number
  page: number
  pageSize: number
  pages: number
  counts: Record<string, number>
}

type Filters = { courseId: string; lessonId: string; uid: string; status: string }

const STATUSES = ['submitted', 'graded', 'needs_resubmission', 'complete', 'incomplete']
const inputClass = 'rounded-md border border-border-card bg-surface px-3 py-2 text-sm text-text-primary'

function label(status: string) {
  return status.replace(/_/g, ' ')
}

export function AssignmentInbox() {
  const [filters, setFilters] = useState<Filters>({ courseId: '', lessonId: '', uid: '', status: '' })
  const [page, setPage] = useState(1)
  const [data, setData] = useState<ListResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [detail, setDetail] = useState<Submission | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState('')
  const [form, setForm] = useState({ grade: '', feedback: '', status: 'submitted', released: false })
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = new URLSearchParams({ page: String(page), pageSize: '20' })
      for (const [key, value] of Object.entries(filters)) if (value.trim()) params.set(key, value.trim())
      const res = await fetch(`/api/admin/assignments?${params}`)
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || `Request failed (${res.status})`)
      setData(await res.json() as ListResponse)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load submissions')
    } finally {
      setLoading(false)
    }
  }, [filters, page])

  useEffect(() => { void load() }, [load])

  const openDetail = useCallback(async (id: string) => {
    setSelectedId(id)
    setDetail(null)
    setDetailError('')
    setMessage('')
    setDetailLoading(true)
    try {
      const res = await fetch(`/api/assignments/${encodeURIComponent(id)}`)
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || `Request failed (${res.status})`)
      const json = await res.json()
      const submission = json.submission as Submission
      setDetail(submission)
      setForm({
        grade: submission.grade == null ? '' : String(submission.grade),
        feedback: submission.feedback || '',
        status: submission.status,
        released: submission.released === 1,
      })
    } catch (err) {
      setDetailError(err instanceof Error ? err.message : 'Could not load submission')
    } finally {
      setDetailLoading(false)
    }
  }, [])

  function changeFilter(key: keyof Filters, value: string) {
    setFilters((prev) => ({ ...prev, [key]: value }))
    setPage(1)
  }

  async function save(e: React.FormEvent) {
    e.preventDefault()
    if (!detail) return
    setSaving(true)
    setMessage('')
    try {
      const res = await fetch(`/api/assignments/${encodeURIComponent(detail.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          grade: form.grade === '' ? null : Number(form.grade),
          feedback: form.feedback,
          status: form.status,
          released: form.released,
        }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json.error || `Request failed (${res.status})`)
      await Promise.all([openDetail(detail.id), load()])
      setMessage('Grading saved.')
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not save grading')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-border-card p-5">
        <h3 className="mb-4 font-semibold text-text-primary">Filters</h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="flex flex-col gap-1 text-xs text-text-secondary">
            Course ID
            <input className={inputClass} inputMode="numeric" value={filters.courseId}
              onChange={(e) => changeFilter('courseId', e.target.value)} placeholder="e.g. 12" />
          </label>
          <label className="flex flex-col gap-1 text-xs text-text-secondary">
            Lesson ID
            <input className={inputClass} inputMode="numeric" value={filters.lessonId}
              onChange={(e) => changeFilter('lessonId', e.target.value)} placeholder="e.g. 34" />
          </label>
          <label className="flex flex-col gap-1 text-xs text-text-secondary">
            Student UID
            <input className={inputClass} value={filters.uid}
              onChange={(e) => changeFilter('uid', e.target.value)} placeholder="usr_…" />
          </label>
          <label className="flex flex-col gap-1 text-xs text-text-secondary">
            Status
            <select className={inputClass} value={filters.status}
              onChange={(e) => changeFilter('status', e.target.value)}>
              <option value="">All statuses</option>
              {STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}
            </select>
          </label>
        </div>
        {data ? (
          <p className="mt-3 text-xs text-text-muted">
            {data.total} submission{data.total === 1 ? '' : 's'} in view ·
            {' '}{Object.entries(data.counts).map(([s, c]) => `${label(s)}: ${c}`).join(' · ') || 'none yet'}
          </p>
        ) : null}
      </section>

      <section className="overflow-hidden rounded-xl border border-border-card">
        {loading ? (
          <p role="status" className="p-8 text-center text-sm text-text-muted">Loading submissions…</p>
        ) : error ? (
          <div role="alert" className="p-8 text-center text-sm text-text-secondary">
            <p>{error}</p>
            <button type="button" onClick={() => void load()}
              className="mt-3 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white">Retry</button>
          </div>
        ) : !data?.items.length ? (
          <p className="p-8 text-center text-sm text-text-muted">No submissions match these filters.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <thead className="bg-surface text-xs text-text-secondary">
                <tr>
                  {['Student', 'Lesson / Course', 'Attempt', 'Status', 'Submitted', 'Grade', 'Released', ''].map((h) => (
                    <th key={h} scope="col" className="border-b border-border-card px-4 py-3 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.items.map((s) => (
                  <tr key={s.id} className={`border-b border-border-card last:border-b-0 ${selectedId === s.id ? 'bg-surface' : ''}`}>
                    <td className="px-4 py-3 align-top">
                      <p className="font-medium text-text-primary">{s.student_name || s.student_display_name || s.uid}</p>
                      <p className="text-xs text-text-muted">{s.student_email || s.uid}</p>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <p className="text-text-primary">{s.lesson_title || `Lesson #${s.lesson_id}`}</p>
                      <p className="text-xs text-text-muted">{s.course_title || (s.course_id ? `Course #${s.course_id}` : '—')}</p>
                    </td>
                    <td className="px-4 py-3 align-top text-text-secondary">#{s.attempt}{s.resubmit_count ? ` (${s.resubmit_count} resub.)` : ''}</td>
                    <td className="px-4 py-3 align-top"><span className="rounded-full bg-surface px-2 py-1 text-xs text-primary">{label(s.status)}</span></td>
                    <td className="px-4 py-3 align-top text-xs text-text-secondary">{new Date(s.created_at).toLocaleString()}</td>
                    <td className="px-4 py-3 align-top text-text-secondary">{s.grade == null ? '—' : s.grade}</td>
                    <td className="px-4 py-3 align-top text-text-secondary">{s.released === 1 ? 'Yes' : 'No'}</td>
                    <td className="px-4 py-3 align-top">
                      <button type="button" onClick={() => void openDetail(s.id)}
                        className="rounded-md border border-border-card px-3 py-1.5 text-xs font-medium text-primary">
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {data && data.total > 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-card px-4 py-3">
            <span className="text-xs text-text-muted">Page {data.page} of {data.pages} · {data.total} total</span>
            <div className="flex gap-2">
              <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}
                className="rounded-md border border-border-card px-3 py-1.5 text-xs text-text-primary disabled:opacity-40">Previous</button>
              <button type="button" disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)}
                className="rounded-md border border-border-card px-3 py-1.5 text-xs text-text-primary disabled:opacity-40">Next</button>
            </div>
          </div>
        ) : null}
      </section>

      {selectedId ? (
        <section className="rounded-xl border border-border-card p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="font-semibold text-text-primary">Submission detail</h3>
            <button type="button" onClick={() => { setSelectedId(null); setDetail(null) }}
              className="text-xs text-text-secondary">Close</button>
          </div>
          {detailLoading ? (
            <p role="status" className="py-8 text-center text-sm text-text-muted">Loading submission…</p>
          ) : detailError ? (
            <div role="alert" className="py-8 text-center text-sm text-text-secondary">{detailError}</div>
          ) : detail ? (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="min-w-0 space-y-3">
                <p className="text-sm text-text-secondary">
                  <span className="font-medium text-text-primary">Student:</span>{' '}
                  {detail.student_name || detail.student_display_name || detail.uid} · {detail.student_email || detail.uid}
                </p>
                <p className="text-sm text-text-secondary">
                  <span className="font-medium text-text-primary">Lesson:</span>{' '}
                  {detail.lesson_title || `Lesson #${detail.lesson_id}`} — {detail.course_title || '—'}
                </p>
                <p className="text-sm text-text-secondary">
                  <span className="font-medium text-text-primary">Attempt:</span> #{detail.attempt} ·
                  {' '}resubmissions: {detail.resubmit_count} · submitted {new Date(detail.created_at).toLocaleString()}
                </p>
                {detail.file_media_id ? (
                  <p className="text-sm text-text-secondary">
                    <span className="font-medium text-text-primary">Attachment:</span>{' '}
                    <a href={`/api/admin/assignments/${encodeURIComponent(detail.id)}/file`} className="text-primary underline">Download file</a>
                  </p>
                ) : null}
                <div className="rounded-lg bg-surface p-3">
                  <p className="mb-1 text-xs font-medium text-text-secondary">Student answer</p>
                  <p className="whitespace-pre-line text-sm text-text-primary">{detail.text || '—'}</p>
                </div>
                <p className="text-xs text-text-muted">
                  Graded by {detail.graded_by || '—'} {detail.graded_at ? `at ${new Date(detail.graded_at).toLocaleString()}` : ''}
                </p>
              </div>
              <form onSubmit={(e) => void save(e)} className="space-y-3">
                <h4 className="font-semibold text-text-primary">Grade &amp; feedback</h4>
                <label className="flex flex-col gap-1 text-xs text-text-secondary">
                  Grade
                  <input type="number" step="any" className={inputClass} value={form.grade}
                    onChange={(e) => setForm({ ...form, grade: e.target.value })} placeholder="e.g. 85" />
                </label>
                <label className="flex flex-col gap-1 text-xs text-text-secondary">
                  Feedback
                  <textarea rows={5} className={inputClass} value={form.feedback}
                    onChange={(e) => setForm({ ...form, feedback: e.target.value })} placeholder="Write feedback for the student" />
                </label>
                <label className="flex flex-col gap-1 text-xs text-text-secondary">
                  Status
                  <select className={inputClass} value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}>
                    {STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}
                  </select>
                </label>
                <label className="flex items-center gap-2 text-sm text-text-secondary">
                  <input type="checkbox" checked={form.released}
                    onChange={(e) => setForm({ ...form, released: e.target.checked })} />
                  Release grade &amp; feedback to student
                </label>
                <button type="submit" disabled={saving}
                  className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
                  {saving ? 'Saving…' : 'Save grading'}
                </button>
                {message ? <p role="status" className="text-sm text-primary">{message}</p> : null}
              </form>
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  )
}
