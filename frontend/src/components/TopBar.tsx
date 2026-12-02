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

const button = 'rounded-full px-3 py-1 text-[13px] font-medium transition active:scale-95 disabled:opacity-30 disabled:pointer-events-none'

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
    <header className="flex items-center gap-1.5 border-b border-ios-line bg-white/80 px-4 py-1.5 backdrop-blur-xl">
      <span className={`size-2 rounded-full ${status === 'live' ? 'animate-pulse bg-ios-red' : 'bg-ios-line'}`} />
      <span className="mr-auto text-[13px] text-ios-gray tabular-nums">
        {status === 'live' ? elapsed : status === 'connecting' ? 'Connecting…' : 'Not recording'}
      </span>

      {busy ? (
        <button className={`${button} bg-ios-red/10 text-ios-red hover:bg-ios-red/15`} onClick={onStop}>
          Stop
        </button>
      ) : (
        <>
          <button
            className={`${button} text-ios-blue hover:bg-ios-blue/10`}
            onClick={() => onStart('mic')}
            title="Transcribe only your microphone"
          >
            Mic only
          </button>
          <button
            className={`${button} bg-ios-blue text-white hover:bg-ios-blue/90`}
            onClick={() => onStart('meeting')}
            title="Share the Teams tab or screen with audio, plus your mic"
          >
            Start meeting
          </button>
        </>
      )}
    </header>
  )
}
