import type { Pin } from '../lib/types'
import { Icon } from './icons'

// The vivid hero panel, with frosted chips on top.
export function PinnedBar({ pins, onUnpin }: { pins: Pin[]; onUnpin: (id: number) => void }) {
  return (
    <section className="accent flex max-h-[22%] shrink-0 flex-wrap items-center gap-1.5 overflow-y-auto rounded-[24px] p-2">
      <span className="flex h-7 shrink-0 items-center gap-1.5 px-2 text-sm font-medium" title="Pinned">
        <Icon name="pin" className="size-3.5" /> Pinned
      </span>
      {pins.length === 0 && <span className="text-[13px] text-white/75">Pin cards or notes to keep them here</span>}
      {pins.map((p) => (
        <span
          key={p.id}
          className="inline-flex animate-card-in items-center gap-1 rounded-full bg-white/20 py-1 pr-1 pl-3 text-[13px] shadow-[inset_0_1px_0_rgb(255_255_255/0.35)] ring-1 ring-white/25 backdrop-blur-md"
        >
          {p.text}
          <button
            onClick={() => onUnpin(p.id)}
            title="Unpin"
            className="flex size-5 items-center justify-center rounded-full text-white/80 transition hover:bg-white/20 hover:text-white"
          >
            ×
          </button>
        </span>
      ))}
    </section>
  )
}
