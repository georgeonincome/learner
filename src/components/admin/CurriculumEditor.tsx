'use client'

import { useCallback, useEffect, useState } from 'react'

/**
 * Curriculum editor (M4/M5): manage chapters + lessons for a course via the CMS
 * API. Drag-free reorder via up/down (position), lesson type select, free flag,
 * publish toggle. Closes the "lessons = client-state string list" mock (audit F2).
 */
const LESSON_TYPES = ['video', 'text', 'audio', 'pdf', 'download', 'asgmt', 'quiz']
const inputCls = 'rounded-[8px] border border-[var(--color-border-card)] bg-white px-3 py-2 text-sm text-[var(--color-text-on-light)] outline-none focus:border-[var(--color-primary)]'
const btnGhost = 'rounded-[8px] border border-[var(--color-border-card)] text-[var(--color-text-on-light)] text-xs px-3 py-1.5 hover:border-[var(--color-primary)] cursor-pointer'
const btnPrimary = 'rounded-[8px] bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white text-xs font-medium px-3 py-1.5 cursor-pointer'

export function CurriculumEditor() {
  const [courses, setCourses] = useState<any[]>([])
  const [courseId, setCourseId] = useState('')
  const [chapters, setChapters] = useState<any[]>([])
  const [lessons, setLessons] = useState<any[]>([])
  const [newChapter, setNewChapter] = useState('')
  const [newLesson, setNewLesson] = useState({ title: '', lesson_type: 'video', chapter_id: '' })
  const [msg, setMsg] = useState('')
  const [editingLesson, setEditingLesson] = useState<any | null>(null)
  const [contentForm, setContentForm] = useState<Record<string, string>>({})

  useEffect(() => { fetch('/api/admin/cms/courses?drafts=1').then((r) => r.json()).then((j) => setCourses(j.items ?? [])) }, [])
  const loadCurriculum = useCallback(async (cid: string) => {
    if (!cid) return
    const [ch, le] = await Promise.all([
      fetch('/api/admin/cms/chapters?drafts=1').then((r) => r.json()),
      fetch('/api/admin/cms/lessons?drafts=1').then((r) => r.json()),
    ])
    setChapters((ch.items ?? []).filter((c: any) => String(c.course_id) === cid).sort((a: any, b: any) => a.position - b.position))
    setLessons((le.items ?? []).filter((l: any) => String(l.course_id) === cid).sort((a: any, b: any) => a.position - b.position))
  }, [])
  useEffect(() => { loadCurriculum(courseId) }, [courseId, loadCurriculum])

  async function addChapter() {
    if (!newChapter.trim() || !courseId) return
    await fetch('/api/admin/cms/chapters', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ course_id: Number(courseId), title: newChapter.trim(), position: chapters.length, is_published: 1 }) })
    setNewChapter(''); setMsg('Chapter added.'); loadCurriculum(courseId)
  }
  async function addLesson() {
    if (!newLesson.title.trim() || !newLesson.chapter_id) return
    await fetch('/api/admin/cms/lessons', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ course_id: Number(courseId), chapter_id: Number(newLesson.chapter_id), title: newLesson.title.trim(), lesson_type: newLesson.lesson_type, position: lessons.length, is_free: 0, is_published: 1, content: {} }) })
    setNewLesson({ title: '', lesson_type: 'video', chapter_id: '' }); setMsg('Lesson added.'); loadCurriculum(courseId)
  }
  async function moveLesson(id: any, dir: -1 | 1) {
    const ordered = lessons.map((l) => l.id)
    const i = ordered.indexOf(id); const j = i + dir
    if (j < 0 || j >= ordered.length) return
    ;[ordered[i], ordered[j]] = [ordered[j], ordered[i]]
    await fetch(`/api/admin/cms/lessons/${id}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'reorder', orderedIds: ordered }) })
    loadCurriculum(courseId)
  }
  async function delLesson(id: any) { await fetch(`/api/admin/cms/lessons/${id}`, { method: 'DELETE' }); loadCurriculum(courseId) }
  async function toggleFree(l: any) { await fetch(`/api/admin/cms/lessons/${l.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ is_free: l.is_free ? 0 : 1 }) }); loadCurriculum(courseId) }

  function openLesson(l: any) {
    let content: Record<string, any> = {}
    try { content = typeof l.content === 'string' ? JSON.parse(l.content || '{}') : (l.content ?? {}) } catch { content = {} }
    setEditingLesson(l)
    setContentForm({
      html: String(content.html ?? content.text ?? content.body ?? ''),
      videoUrl: String(content.videoUrl ?? ''),
      audioUrl: String(content.audioUrl ?? ''),
      fileMediaId: String(content.fileMediaId ?? ''),
      fileName: String(content.fileName ?? ''),
      prompt: String(content.prompt ?? ''),
      questions: JSON.stringify(content.questions ?? [], null, 2),
      duration_sec: String(l.duration_sec ?? ''),
      drip_offset_days: String(l.drip_offset_days ?? ''),
      prerequisite_lesson_id: String(l.prerequisite_lesson_id ?? ''),
      is_published: String(l.is_published ?? 1),
    })
  }

  async function saveLessonContent() {
    if (!editingLesson) return
    let content: Record<string, any> = {}
    try { content = typeof editingLesson.content === 'string' ? JSON.parse(editingLesson.content || '{}') : (editingLesson.content ?? {}) } catch { content = {} }
    let questions: any[] = []
    try { questions = JSON.parse(contentForm.questions || '[]') } catch { setMsg('Questions must be valid JSON. Nothing was saved.'); return }
    const nextContent = {
      ...content,
      html: contentForm.html,
      videoUrl: contentForm.videoUrl || null,
      audioUrl: contentForm.audioUrl || null,
      fileMediaId: contentForm.fileMediaId || null,
      fileName: contentForm.fileName || '',
      prompt: contentForm.prompt || '',
      questions,
      pending: false,
    }
    const res = await fetch(`/api/admin/cms/lessons/${editingLesson.id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        content: nextContent,
        duration_sec: Number(contentForm.duration_sec) || 0,
        drip_offset_days: Number(contentForm.drip_offset_days) || 0,
        prerequisite_lesson_id: contentForm.prerequisite_lesson_id ? Number(contentForm.prerequisite_lesson_id) : null,
        is_published: Number(contentForm.is_published) || 0,
      }),
    })
    if (!res.ok) { const j = await res.json().catch(() => ({})); setMsg(j.error ?? 'Could not save lesson content.'); return }
    setMsg('Lesson content saved.'); setEditingLesson(null); loadCurriculum(courseId)
  }

  return (
    <div className="rounded-[10px] border border-[var(--color-border-card)] bg-[var(--color-bg-surface)] p-6 mt-8">
      <h3 className="font-heading font-bold text-lg text-[var(--color-text-primary)] mb-4">Curriculum (chapters &amp; lessons)</h3>
      <label className="block mb-4">
        <span className="block text-sm text-[var(--color-text-secondary)] mb-1">Course</span>
        <select className={inputCls + ' w-full'} value={courseId} onChange={(e) => setCourseId(e.target.value)}>
          <option value="">Select a course…</option>
          {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select>
      </label>
      {msg ? <p role="status" className="text-sm text-[var(--color-primary-text)] mb-3">{msg}</p> : null}
      {courseId ? (
        <>
          <div className="flex gap-2 mb-4 flex-wrap">
            <input className={inputCls + ' flex-1 min-w-[200px]'} placeholder="New chapter title" value={newChapter} onChange={(e) => setNewChapter(e.target.value)} />
            <button className={btnPrimary} onClick={addChapter}>+ Chapter</button>
          </div>
          <div className="space-y-3 mb-6">
            {chapters.map((ch) => (
              <div key={ch.id} className="rounded-[8px] border border-[var(--color-border-card)] p-3">
                <p className="text-sm font-medium text-[var(--color-text-primary)] mb-2">{ch.position + 1}. {ch.title}</p>
                <ul className="space-y-1 list-none p-0 m-0 mb-2">
                  {lessons.filter((l) => l.chapter_id === ch.id).map((l) => (
                    <li key={l.id} className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)]">
                      <span className="uppercase text-[var(--color-text-muted)] w-16">{l.lesson_type}</span>
                      <span className="flex-1 truncate">{l.title}</span>
                      <button className={btnGhost} onClick={() => openLesson(l)}>Edit content</button>
                      <button className={btnGhost} onClick={() => toggleFree(l)}>{l.is_free ? 'Free ✓' : 'Locked'}</button>
                      <button className={btnGhost} onClick={() => moveLesson(l.id, -1)}>↑</button>
                      <button className={btnGhost} onClick={() => moveLesson(l.id, 1)}>↓</button>
                      <button className={btnGhost} onClick={() => delLesson(l.id)}>✕</button>
                    </li>
                  ))}
                </ul>
                <div className="flex gap-2 flex-wrap">
                  <select className={inputCls} value={newLesson.chapter_id === String(ch.id) ? newLesson.lesson_type : 'video'} onChange={(e) => setNewLesson({ ...newLesson, chapter_id: String(ch.id), lesson_type: e.target.value })}>
                    {LESSON_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                  <input className={inputCls + ' flex-1 min-w-[160px]'} placeholder="New lesson title" value={newLesson.chapter_id === String(ch.id) ? newLesson.title : ''} onChange={(e) => setNewLesson({ ...newLesson, chapter_id: String(ch.id), title: e.target.value })} />
                  <button className={btnPrimary} onClick={addLesson}>+ Lesson</button>
                </div>
              </div>
            ))}
            {!chapters.length ? <p className="text-sm text-[var(--color-text-muted)]">No chapters yet.</p> : null}
          </div>

          {editingLesson ? (
            <div className="mb-6 rounded-[10px] border border-[var(--color-primary)] bg-white p-4">
              <div className="mb-3 flex items-center justify-between">
                <h4 className="font-heading text-sm font-bold text-[var(--color-text-on-light)]">
                  Lesson content — {editingLesson.title}
                </h4>
                <button className={btnGhost} onClick={() => setEditingLesson(null)}>Close</button>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <label className="md:col-span-2">
                  <span className="block text-xs text-[var(--color-text-secondary-on-light)] mb-1">Text / HTML content</span>
                  <textarea rows={5} className={inputCls + ' w-full'} value={contentForm.html ?? ''} onChange={(e) => setContentForm({ ...contentForm, html: e.target.value })} />
                </label>
                <label>
                  <span className="block text-xs text-[var(--color-text-secondary-on-light)] mb-1">Video URL</span>
                  <input className={inputCls + ' w-full'} value={contentForm.videoUrl ?? ''} onChange={(e) => setContentForm({ ...contentForm, videoUrl: e.target.value })} />
                </label>
                <label>
                  <span className="block text-xs text-[var(--color-text-secondary-on-light)] mb-1">Audio URL</span>
                  <input className={inputCls + ' w-full'} value={contentForm.audioUrl ?? ''} onChange={(e) => setContentForm({ ...contentForm, audioUrl: e.target.value })} />
                </label>
                <label>
                  <span className="block text-xs text-[var(--color-text-secondary-on-light)] mb-1">File media ID (PDF/download)</span>
                  <input className={inputCls + ' w-full'} value={contentForm.fileMediaId ?? ''} onChange={(e) => setContentForm({ ...contentForm, fileMediaId: e.target.value })} />
                </label>
                <label>
                  <span className="block text-xs text-[var(--color-text-secondary-on-light)] mb-1">File name</span>
                  <input className={inputCls + ' w-full'} value={contentForm.fileName ?? ''} onChange={(e) => setContentForm({ ...contentForm, fileName: e.target.value })} />
                </label>
                <label className="md:col-span-2">
                  <span className="block text-xs text-[var(--color-text-secondary-on-light)] mb-1">Assignment / quiz prompt</span>
                  <textarea rows={2} className={inputCls + ' w-full'} value={contentForm.prompt ?? ''} onChange={(e) => setContentForm({ ...contentForm, prompt: e.target.value })} />
                </label>
                <label className="md:col-span-2">
                  <span className="block text-xs text-[var(--color-text-secondary-on-light)] mb-1">Quiz questions (JSON array)</span>
                  <textarea rows={4} className={inputCls + ' w-full'} value={contentForm.questions ?? '[]'} onChange={(e) => setContentForm({ ...contentForm, questions: e.target.value })} />
                </label>
                <label>
                  <span className="block text-xs text-[var(--color-text-secondary-on-light)] mb-1">Duration (seconds)</span>
                  <input type="number" className={inputCls + ' w-full'} value={contentForm.duration_sec ?? ''} onChange={(e) => setContentForm({ ...contentForm, duration_sec: e.target.value })} />
                </label>
                <label>
                  <span className="block text-xs text-[var(--color-text-secondary-on-light)] mb-1">Drip offset (days)</span>
                  <input type="number" className={inputCls + ' w-full'} value={contentForm.drip_offset_days ?? ''} onChange={(e) => setContentForm({ ...contentForm, drip_offset_days: e.target.value })} />
                </label>
                <label>
                  <span className="block text-xs text-[var(--color-text-secondary-on-light)] mb-1">Prerequisite lesson ID</span>
                  <input className={inputCls + ' w-full'} value={contentForm.prerequisite_lesson_id ?? ''} onChange={(e) => setContentForm({ ...contentForm, prerequisite_lesson_id: e.target.value })} />
                </label>
                <label>
                  <span className="block text-xs text-[var(--color-text-secondary-on-light)] mb-1">Published (1/0)</span>
                  <input className={inputCls + ' w-full'} value={contentForm.is_published ?? '1'} onChange={(e) => setContentForm({ ...contentForm, is_published: e.target.value })} />
                </label>
              </div>
              <button className={btnPrimary + ' mt-4'} onClick={saveLessonContent}>Save lesson content</button>
            </div>
          ) : null}
        </>
      ) : <p className="text-sm text-[var(--color-text-muted)]">Select a course to edit its curriculum.</p>}
    </div>
  )
}
