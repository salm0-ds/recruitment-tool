import type { Pin } from '../lib/types'
import { Icon } from './icons'

export function PinnedBar({ pins, onUnpin }: { pins: Pin[]; onUnpin: (id: number) => void }) {
  return (
    <section className="flex max-h-[22%] shrink-0 flex-wrap items-center gap-2 overflow-y-auto px-1">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/80 text-mute shadow-soft" title="Pinned">
        <Icon name="pin" className="size-3.5" />
      </span>
      {pins.length === 0 && <span className="text-[13px] text-mute">Pin cards or notes to keep them here</span>}
      {pins.map((p) => (
        <span
          key={p.id}
          className="inline-flex animate-card-in items-center gap-1 rounded-full bg-white/80 py-1.5 pr-1.5 pl-3.5 text-[13px] shadow-soft"
        >
          {p.text}
          <button
            onClick={() => onUnpin(p.id)}
            title="Unpin"
            className="flex size-5 items-center justify-center rounded-full text-mute transition hover:bg-ink/5 hover:text-ink"
          >
            ×
          </button>
        </span>
      ))}
    </section>
  )
}
