'use client'

import { useEffect, useState } from 'react'

interface Props {
  endTime: string
  numberFontSize?: number
  numberFontColor?: string
  labelFontSize?: number
  labelFontColor?: string
  showLabels?: boolean
  daysLabel: string
  hoursLabel: string
  minutesLabel: string
  secondsLabel: string
  endText: string
}

function pad(n: number) {
  return String(n).padStart(2, '0')
}

export function SiteCountdown(props: Props) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])

  const end = new Date(props.endTime).getTime()
  const diff = Math.max(0, end - now)
  const days = Math.floor(diff / 86_400_000)
  const hours = Math.floor((diff % 86_400_000) / 3_600_000)
  const minutes = Math.floor((diff % 3_600_000) / 60_000)
  const seconds = Math.floor((diff % 60_000) / 1000)
  const done = diff <= 0

  const cells = [
    { value: pad(days), label: props.daysLabel },
    { value: pad(hours), label: props.hoursLabel },
    { value: pad(minutes), label: props.minutesLabel },
    { value: pad(seconds), label: props.secondsLabel },
  ]

  if (done) {
    return (
      <div className="ezy-countdown" style={{ padding: 20, textAlign: 'center' }}>
        <strong style={{ fontSize: props.numberFontSize ?? 24, color: props.numberFontColor ?? '#000' }}>
          {props.endText}
        </strong>
      </div>
    )
  }

  return (
    <div className="ezy-countdown" style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
      {cells.map((c) => (
        <div
          key={c.label}
          style={{
            minWidth: 70,
            padding: '10px 6px',
            textAlign: 'center',
            borderRadius: 8,
            background: 'var(--brand-primary, #6662ff)',
          }}
        >
          <div style={{ fontSize: props.numberFontSize ?? 24, fontWeight: 600, color: props.numberFontColor ?? '#000' }}>
            {c.value}
          </div>
          {props.showLabels !== false ? (
            <div style={{ fontSize: props.labelFontSize ?? 14, color: props.labelFontColor ?? '#000' }}>{c.label}</div>
          ) : null}
        </div>
      ))}
    </div>
  )
}
