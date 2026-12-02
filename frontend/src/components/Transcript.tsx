import { useState } from 'react'
import { useFollowScroll } from '../lib/useFollowScroll'
import type { Line, Speaker } from '../lib/types'
import { Icon } from './icons'

function Row({ speaker, text, interim }: { speaker: Speaker; text: string; interim?: boolean }) {
  // Client words stand out; my own lines are quieter.
  const tone = speaker === 'Client' ? 'text-ink' : 'text-mute'
  return (
    <p className={`${tone} ${interim ? 'opacity-50' : ''}`}>
      <span className="mr-1.5 font-medium">{speaker}</span>
      {text}
    </p>
  )
}

export function Transcript({ lines, interim }: { lines: Line[]; interim: Partial<Record<Speaker, string>> }) {
  const [open, setOpen] = useState(true)
  const { ref, onScroll } = useFollowScroll<HTMLDivElement>([lines, interim, open])
  const empty = lines.length === 0 && !interim.Me && !interim.Client

  return (
    <section className={`glass flex shrink-0 flex-col ${open ? 'h-[22%] min-h-28' : ''}`}>
      <button onClick={() => setOpen(!open)} className="flex items-center gap-2 px-5 pt-3.5 pb-2 text-left">
        <span className="text-sm text-mute">
          Transcript{lines.length > 0 && <span className="text-ink">: {lines.length} lines</span>}
        </span>
        <Icon name="chevron" className={`ml-auto size-4 text-mute transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div ref={ref} onScroll={onScroll} className="min-h-0 flex-1 overflow-y-auto px-5 pb-3 text-[13px] leading-relaxed [mask-image:linear-gradient(to_bottom,transparent,black_12px)]">
          {empty && <p className="text-mute">The conversation will appear here.</p>}
          {lines.map((l, i) => (
            <Row key={i} {...l} />
          ))}
          {(['Me', 'Client'] as const).map((s) => interim[s] && <Row key={s} speaker={s} text={interim[s]!} interim />)}
        </div>
      )}
    </section>
  )
}
