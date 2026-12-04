import { useState } from 'react'
import { useFollowScroll } from '../lib/useFollowScroll'
import type { Line, Speaker } from '../lib/types'
import { Icon } from './icons'

// Compact, chat-style line: coloured name, then the words.
function Row({ speaker, text, interim }: { speaker: Speaker; text: string; interim?: boolean }) {
  const client = speaker === 'Client'
  return (
    <p className={`${client ? 'text-white' : 'text-white/55'} ${interim ? 'opacity-50' : ''}`}>
      <span className={`mr-2 font-medium ${client ? 'text-sky-300' : 'text-violet-300/80'}`}>{speaker}</span>
      {text}
    </p>
  )
}

export function Transcript({ lines, interim }: { lines: Line[]; interim: Partial<Record<Speaker, string>> }) {
  const [open, setOpen] = useState(true)
  const { ref, onScroll } = useFollowScroll<HTMLDivElement>([lines, interim, open])
  const empty = lines.length === 0 && !interim.Me && !interim.Client

  return (
    <section data-tour="transcript" className={`flex shrink-0 flex-col rounded-[14px] bg-gradient-to-b from-[#262d3d]/[0.98] to-ink/[0.96] backdrop-blur-xl shadow-[inset_0_1px_0_rgb(255_255_255/0.1),inset_0_0_0_1px_rgb(255_255_255/0.06),0_8px_24px_-8px_rgb(29_36_51/0.35)] ${open ? 'h-[22%] min-h-28' : ''}`}>
      <button onClick={() => setOpen(!open)} className="flex items-center gap-2 px-4 pt-2.5 pb-1.5 text-left">
        <span className="text-sm text-white/50">
          Transcript{lines.length > 0 && <span className="text-white/80">: {lines.length} lines</span>}
        </span>
        <Icon name="chevron" className={`ml-auto size-4 text-white/50 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div
          ref={ref}
          onScroll={onScroll}
          className="min-h-0 flex-1 overflow-y-auto px-4 pb-2.5 font-mono text-xs leading-normal [mask-image:linear-gradient(to_bottom,transparent,black_10px)]"
        >
          {empty && <p className="text-white/40">The conversation will appear here.</p>}
          {lines.map((l, i) => (
            <Row key={i} {...l} />
          ))}
          {(['Me', 'Client'] as const).map((s) => interim[s] && <Row key={s} speaker={s} text={interim[s]!} interim />)}
        </div>
      )}
    </section>
  )
}
