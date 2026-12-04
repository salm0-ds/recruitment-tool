import type { Pin } from '../lib/types'
import { Icon } from './icons'

// The vivid hero panel, with frosted chips on top.
export function PinnedBar({ pins, onUnpin }: { pins: Pin[]; onUnpin: (id: number) => void }) {
  return (
    <section data-tour="pinned" className="accent-soft flex max-h-[22%] shrink-0 flex-wrap items-center gap-1.5 overflow-y-auto rounded-[14px] p-2">
      <span className="flex h-7 shrink-0 items-center gap-1.5 px-2 text-sm font-medium [text-shadow:0_1px_2px_rgb(157_23_77/0.3)]" title="Pinned">
        <Icon name="pin" className="size-3.5" /> Pinned
      </span>
      {pins.length === 0 && <span className="text-[13px] text-white/90 [text-shadow:0_1px_2px_rgb(157_23_77/0.3)]">Pin cards or notes to keep them here</span>}
      {pins.map((p) => (
        <span
          key={p.id}
          className="inline-flex animate-card-in items-center gap-1 rounded-lg bg-white/80 py-1 pr-1 pl-2.5 text-[13px] text-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.9)] ring-1 ring-white/60 backdrop-blur-md"
        >
          {p.text}
          <button
            onClick={() => onUnpin(p.id)}
            title="Unpin"
            className="flex size-5 items-center justify-center rounded-md text-mute transition hover:bg-ink/5 hover:text-ink"
          >
            ×
          </button>
        </span>
      ))}
    </section>
  )
}
