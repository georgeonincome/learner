'use client'

import { RefObject } from 'react'
import { formatTime } from '@/lib/transcript'

/**
 * Reference-supported media controls (play/pause, volume, speed, ±10s, seek,
 * fullscreen). Appropriate only for native <video>/<audio> elements; embedded
 * iframes keep their own player controls.
 */
export function VideoControls({
  mediaRef,
  currentTime,
  duration,
  playing,
  muted,
  speed,
  onTogglePlay,
  onMute,
  onSpeed,
  onSeek,
  onFullscreen,
}: {
  mediaRef: RefObject<HTMLVideoElement | HTMLAudioElement | null>
  currentTime: number
  duration: number
  playing: boolean
  muted: boolean
  speed: number
  onTogglePlay: () => void
  onMute: () => void
  onSpeed: (speed: number) => void
  onSeek: (seconds: number) => void
  onFullscreen: () => void
}) {
  const max = Number.isFinite(duration) && duration > 0 ? duration : 0
  const seekBy = (delta: number) => onSeek(Math.max(0, Math.min(max || currentTime + delta, currentTime + delta)))

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-b-lg border-t border-[var(--color-border)] bg-[var(--color-light-gray)] px-3 py-2 text-[var(--color-text-on-light)]" aria-label="Media controls">
      <button type="button" onClick={onTogglePlay} aria-label={playing ? 'Pause' : 'Play'} className="rounded bg-[#6662ff] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#3a34df]">
        {playing ? '❚❚ Pause' : '▶ Play'}
      </button>
      <button type="button" onClick={() => seekBy(-10)} aria-label="Back 10 seconds" className="rounded border border-[#caccd6] bg-white px-2 py-1.5 text-xs hover:border-[#6662ff]">−10s</button>
      <button type="button" onClick={() => seekBy(10)} aria-label="Forward 10 seconds" className="rounded border border-[#caccd6] bg-white px-2 py-1.5 text-xs hover:border-[#6662ff]">+10s</button>
      <span className="font-mono text-xs tabular-nums">{formatTime(currentTime)} / {formatTime(duration)}</span>
      <input
        type="range" min={0} max={max || 1} step={0.1} value={Math.min(currentTime, max || 1)}
        onChange={(e) => onSeek(Number(e.target.value))}
        aria-label="Seek"
        className="min-w-[100px] flex-1 accent-[#6662ff]"
      />
      <button type="button" onClick={onMute} aria-label={muted ? 'Unmute' : 'Mute'} className="rounded border border-[#caccd6] bg-white px-2 py-1.5 text-xs hover:border-[#6662ff]">
        {muted ? '🔇' : '🔊'}
      </button>
      <label className="flex items-center gap-1 text-xs">
        Speed
        <select value={speed} onChange={(e) => onSpeed(Number(e.target.value))} aria-label="Playback speed" className="rounded border border-[#caccd6] bg-white px-1.5 py-1 text-xs">
          {[0.75, 1, 1.25, 1.5, 2].map((s) => <option key={s} value={s}>{s}×</option>)}
        </select>
      </label>
      <button type="button" onClick={onFullscreen} aria-label="Full screen" className="rounded border border-[#caccd6] bg-white px-2 py-1.5 text-xs hover:border-[#6662ff]" title="Fullscreen">⛶</button>
    </div>
  )
}
