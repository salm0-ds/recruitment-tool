import { useState } from 'react'
import { useFollowScroll } from '../lib/useFollowScroll'
import type { Line, Speaker } from '../lib/types'
import { Icon } from './icons'

// Compact, chat-style lines: coloured name, then the words.
function Row({ speaker, text, interim }: { speaker: Speaker; text: string; interim?: boolean }) {
  const client = speaker === 'Client'
  return (
    <p className={`py-px ${client ? 'text-zinc-100' : 'text-zinc-400'} ${interim ? 'opacity-50' : ''}`}>
      <span className={`mr-2 font-medium ${client ? 'text-sky-400' : 'text-zinc-500'}`}>{client ? 'Client' : 'Me'}</span>
      {text}
    </p>
  )
}

export function Transcript({ lines, interim }: { lines: Line[]; interim: Partial<Record<Speaker, string>> }) {
  const [open, setOpen] = useState(true)
  const { ref, onScroll } = useFollowScroll<HTMLDivElement>([lines, interim, open])
  const empty = lines.length === 0 && !interim.Me && !interim.Client

  return (
    <section className="flex flex-col">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 pt-2 pb-1 text-[11px] font-medium tracking-wider text-zinc-500 uppercase hover:text-zinc-300"
      >
        Transcript
        {lines.length > 0 && <span className="rounded bg-white/10 px-1.5 font-mono text-zinc-300 normal-case">{lines.length}</span>}
        <Icon name="chevron" className={`ml-auto size-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div
          ref={ref}
          onScroll={onScroll}
          className="h-[22dvh] min-h-24 overflow-y-auto px-3 pb-2 font-mono text-xs leading-[1.6] [mask-image:linear-gradient(to_bottom,transparent,black_10px)]"
        >
          {empty && <p className="text-zinc-500">Waiting for the conversation…</p>}
          {lines.map((l, i) => (
            <Row key={i} {...l} />
          ))}
          {(['Me', 'Client'] as const).map((s) => interim[s] && <Row key={s} speaker={s} text={interim[s]!} interim />)}
        </div>
      )}
    </section>
  )
}
