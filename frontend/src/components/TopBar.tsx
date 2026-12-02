import { useEffect, useState } from 'react'
import type { Source } from '../lib/audio'
import type { Status } from '../lib/useMeeting'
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

const button = 'flex h-8 items-center justify-center gap-1.5 rounded-lg text-[13px] font-medium transition active:scale-95'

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
    <header className="flex items-center gap-2.5 border-b border-white/10 px-3 py-2">
      <div className="flex size-8 items-center justify-center rounded-lg bg-white/10">
        <Icon name="wave" className="size-4" />
      </div>
      <div className="mr-auto flex items-baseline gap-2">
        <span className="text-sm font-medium">Recruiter Assistant</span>
        <span className="flex items-center gap-1.5 font-mono text-xs text-zinc-400 tabular-nums">
          {status === 'live' && <span className="size-1.5 animate-pulse rounded-full bg-red-500" />}
          {status === 'live' ? elapsed : status === 'connecting' ? 'connecting…' : 'ready'}
        </span>
      </div>

      {busy ? (
        <button onClick={onStop} className={`${button} bg-red-500/15 px-3 text-red-400 hover:bg-red-500/25`}>
          <Icon name="stop" className="size-3" /> Stop
        </button>
      ) : (
        <>
          <button
            onClick={() => onStart('mic')}
            title="Mic only (transcribe just your microphone)"
            className={`${button} w-8 bg-white/10 text-zinc-200 hover:bg-white/15`}
          >
            <Icon name="mic" className="size-4" />
          </button>
          <button
            onClick={() => onStart('meeting')}
            title="Share the Teams tab or screen with audio, plus your mic"
            className={`${button} bg-white px-3 text-ink hover:bg-zinc-200`}
          >
            Start meeting
          </button>
        </>
      )}
    </header>
  )
}
