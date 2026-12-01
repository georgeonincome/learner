'use client'

import { useCallback, useEffect, useState } from 'react'

interface DiscussionItem {
  id: string
  author_name: string
  body: string
  created_at: string
  auth_user_id: string
}

/** Basic lesson discussion — display existing posts, add own, delete own. */
export function LessonDiscussion({ lessonId }: { lessonId: string }) {
  const [items, setItems] = useState<DiscussionItem[]>([])
  const [body, setBody] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [currentUid, setCurrentUid] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    const [list, me] = await Promise.all([
      fetch(`/api/lesson-discussions?lessonId=${encodeURIComponent(lessonId)}`, { cache: 'no-store' }),
      fetch('/api/auth/me', { cache: 'no-store' }),
    ])
    if (list.ok) setItems((await list.json()).items ?? [])
    else setError('Could not load discussion.')
    if (me.ok) setCurrentUid(String((await me.json())?.id ?? ''))
    setLoading(false)
  }, [lessonId])

  useEffect(() => { void load() }, [load])

  async function post(e: React.FormEvent) {
    e.preventDefault()
    if (!body.trim()) return
    const res = await fetch('/api/lesson-discussions', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lessonId, body }),
    })
    if (res.ok) { setBody(''); setError(''); await load() }
    else setError((await res.json().catch(() => ({}))).error ?? 'Could not post.')
  }

  async function remove(id: string) {
    const res = await fetch(`/api/lesson-discussions/${encodeURIComponent(id)}`, { method: 'DELETE' })
    if (res.ok) await load(); else setError('Could not delete your post.')
  }

  return (
    <div className="p-4">
      <form onSubmit={post} className="mb-5">
        <textarea rows={3} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Ask a question or share a thought about this lesson…" className="w-full rounded-lg border border-[var(--color-border)] bg-white px-3 py-2 text-[13px] text-[var(--color-text-on-light)]" />
        <button type="submit" className="mt-2 rounded-[10px] bg-[#6662ff] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#3a34df]">Post comment</button>
      </form>
      {error ? <p role="alert" className="mb-3 text-[12px] text-[#e93136]">{error}</p> : null}
      {loading ? <p className="text-[13px] text-[#6b7280]">Loading discussion…</p> : items.length === 0 ? (
        <p className="text-[13px] text-[#6b7280]">No comments yet. Start the discussion.</p>
      ) : (
        <ul className="m-0 list-none space-y-3">
          {items.map((item) => (
            <li key={item.id} className="rounded-[8px] border border-[#e6e6e6] bg-white p-3">
              <p className="text-[11px] text-[#6b7280]">{item.author_name} · {new Date(item.created_at).toLocaleString()}</p>
              <p className="mt-1 whitespace-pre-line text-[13px] text-[var(--color-text-on-light)]">{item.body}</p>
              {item.auth_user_id === currentUid ? (
                <button type="button" onClick={() => remove(item.id)} className="mt-2 text-[12px] text-[#e93136]">Delete</button>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
