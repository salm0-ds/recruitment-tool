import type { Pin } from '../lib/types'
import { Icon } from './icons'

// Its own tinted panel so it stands apart from the cards.
export function PinnedBar({ pins, onUnpin }: { pins: Pin[]; onUnpin: (id: number) => void }) {
  return (
    <section className="flex max-h-[22%] shrink-0 flex-wrap items-center gap-1.5 overflow-y-auto rounded-[24px] bg-gradient-to-r from-orange-100 to-pink-100 p-2 shadow-soft">
      <span className="flex h-7 shrink-0 items-center gap-1.5 px-2 text-sm font-medium text-orange-700" title="Pinned">
        <Icon name="pin" className="size-3.5" /> Pinned
      </span>
      {pins.length === 0 && <span className="text-[13px] text-orange-700/60">Pin cards or notes to keep them here</span>}
      {pins.map((p) => (
        <span
          key={p.id}
          className="inline-flex animate-card-in items-center gap-1 rounded-full bg-white py-1 pr-1 pl-3 text-[13px] shadow-soft"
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
