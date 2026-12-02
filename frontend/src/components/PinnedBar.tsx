import type { Pin } from '../lib/types'
import { Icon } from './icons'

export function PinnedBar({ pins, onUnpin }: { pins: Pin[]; onUnpin: (id: number) => void }) {
  return (
    <section className="max-h-[22%] shrink-0 overflow-y-auto rounded-xl border border-amber-200 bg-amber-50 px-3 py-2">
      <h2 className="flex items-center gap-1.5 text-[11px] font-medium tracking-wider text-amber-700 uppercase">
        <Icon name="pin" className="size-3" /> Pinned
        {pins.length > 0 && <span className="font-mono">{pins.length}</span>}
      </h2>
      {pins.length === 0 ? (
        <p className="mt-0.5 text-[13px] text-amber-700/70">Pin a card or type a note to keep it here.</p>
      ) : (
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {pins.map((p) => (
            <span
              key={p.id}
              className="inline-flex animate-card-in items-center gap-1 rounded-md border border-amber-200 bg-white py-0.5 pr-0.5 pl-2 text-[13px]"
            >
              {p.text}
              <button
                onClick={() => onUnpin(p.id)}
                title="Unpin"
                className="flex size-5 items-center justify-center rounded text-mute transition hover:bg-zinc-100 hover:text-ink"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
    </section>
  )
}
