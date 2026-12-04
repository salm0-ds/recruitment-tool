import { useEffect, useState } from 'react'
import type { Source } from '../lib/audio'
import type { Status } from '../lib/useMeeting'
import { startTour } from '../lib/tour'
import { Icon } from './icons'

function useElapsed(startedAt: number | null) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!startedAt) return
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [startedAt])
  if (!startedAt) return ''
  const s = Math.max(0, Math.floor((now - startedAt) / 1000))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

const round = 'flex items-center justify-center rounded-full transition active:scale-95'

export function TopBar({
  status,
  startedAt,
  onStart,
  onStop,
}: {
  status: Status
  startedAt: number | null
  onStart: (source: Source) => void
  onStop: () => void
}) {
  const elapsed = useElapsed(startedAt)
  const busy = status !== 'idle'

  return (
    <header className="flex shrink-0 items-center gap-3 px-1">
      <div className="flex size-10 items-center justify-center rounded-2xl bg-ink text-white shadow-soft">
        <Icon name="wave" />
      </div>
      <div data-tour="status" className="mr-auto leading-tight">
        <div className="text-xs text-mute">Recruiter Assistant</div>
        <div className="flex items-center gap-1.5 text-[15px] font-medium tabular-nums">
          {status === 'live' && <span className="size-1.5 animate-pulse rounded-full bg-c" />}
          {status === 'live' ? `Live · ${elapsed}` : status === 'connecting' ? 'Connecting…' : 'Ready'}
        </div>
      </div>

      {busy ? (
        <button onClick={onStop} className={`${round} h-10 gap-2 bg-white/80 px-4 text-sm font-medium text-c shadow-soft hover:bg-white`}>
          <Icon name="stop" className="size-3.5" /> Stop
        </button>
      ) : (
        <div data-tour="start" className="flex items-center gap-3">
          <button
            onClick={() => onStart('mic')}
            title="Mic only (transcribe just your microphone)"
            className={`${round} size-10 bg-white/80 text-ink shadow-soft hover:bg-white`}
          >
            <Icon name="mic" />
          </button>
          <button
            onClick={() => onStart('meeting')}
            title="Share the Teams tab or screen with audio, plus your mic"
            className={`${round} accent h-10 px-4 text-sm font-medium hover:brightness-105`}
          >
            Start meeting
          </button>
        </div>
      )}
      <button
        data-tour="help"
        onClick={startTour}
        title="Show the tour again"
        className={`${round} size-8 bg-white/80 text-sm font-medium text-mute shadow-soft hover:bg-white hover:text-ink`}
      >
        ?
      </button>
    </header>
  )
}
