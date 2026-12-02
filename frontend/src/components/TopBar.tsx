import { useEffect, useState } from 'react'
import type { Source } from '../lib/audio'
import type { Status } from '../lib/useMeeting'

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

const button =
  'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-40 disabled:pointer-events-none'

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
    <header className="flex items-center gap-2 border-b border-zinc-200 px-4 py-2.5 dark:border-zinc-800">
      <span className="relative flex size-2">
        {status === 'live' && <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />}
        <span className={`relative inline-flex size-2 rounded-full ${status === 'live' ? 'bg-emerald-500' : 'bg-zinc-300 dark:bg-zinc-700'}`} />
      </span>
      <span className="mr-auto text-xs text-zinc-500 tabular-nums">
        {status === 'live' ? `Live ${elapsed}` : status === 'connecting' ? 'Connecting…' : 'Idle'}
      </span>

      <button
        className={`${button} text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800`}
        disabled={busy}
        onClick={() => onStart('mic')}
        title="Transcribe only your microphone"
      >
        Mic
      </button>
      <button
        className={`${button} bg-zinc-900 text-white hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200`}
        disabled={busy}
        onClick={() => onStart('meeting')}
        title="Share the Teams tab or screen with audio, plus your mic"
      >
        Start meeting
      </button>
      <button
        className={`${button} text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950`}
        disabled={!busy}
        onClick={onStop}
      >
        Stop
      </button>
    </header>
  )
}
