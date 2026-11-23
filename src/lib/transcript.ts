/** Transcript cue parsing — never generates invented transcript content. */
export interface TranscriptCue { start: number; end: number; text: string }

function toSeconds(value: string): number {
  const clean = value.trim().replace(',', '.')
  const parts = clean.split(':').map(Number)
  if (parts.some((n) => !Number.isFinite(n))) return 0
  if (parts.length === 3) return (parts[0] ?? 0) * 3600 + (parts[1] ?? 0) * 60 + (parts[2] ?? 0)
  if (parts.length === 2) return (parts[0] ?? 0) * 60 + (parts[1] ?? 0)
  return parts[0] ?? 0
}

/** Accept structured cues or a WebVTT/SRT string from lesson content. */
export function parseTranscript(input: unknown): TranscriptCue[] {
  if (!input) return []
  if (Array.isArray(input)) {
    return input.flatMap((cue: any) => {
      if (!cue || typeof cue !== 'object') return []
      const start = Number(cue.start ?? cue.startTime ?? cue.begin)
      const end = Number(cue.end ?? cue.endTime ?? cue.finish)
      const text = String(cue.text ?? cue.body ?? '').trim()
      if (!Number.isFinite(start) || !text) return []
      return [{ start, end: Number.isFinite(end) ? end : start + 5, text }]
    })
  }
  if (typeof input !== 'string') return []
  const cues: TranscriptCue[] = []
  const lines = input.split(/\r?\n/)
  let current: TranscriptCue | null = null
  for (const line of lines) {
    const match = line.match(/(\d{1,2}:\d{2}(?::\d{2})?[.,]\d{1,3})\s*-->\s*(\d{1,2}:\d{2}(?::\d{2})?[.,]\d{1,3})/)
    if (match) {
      if (current) cues.push(current)
      current = { start: toSeconds(match[1]!), end: toSeconds(match[2]!), text: '' }
      continue
    }
    if (current) {
      const text = line.trim()
      if (text && !/^(WEBVTT|NOTE\b|\d+$)/.test(text)) {
        current.text += (current.text ? ' ' : '') + text.replace(/<[^>]+>/g, '')
      }
    }
  }
  if (current?.text.trim()) cues.push(current)
  return cues.filter((c) => c.text.trim())
}

export function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const ss = String(s % 60).padStart(2, '0')
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`
}
