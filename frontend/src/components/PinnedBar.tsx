import type { Pin } from '../lib/types'

export function PinnedBar({ pins, onUnpin }: { pins: Pin[]; onUnpin: (id: number) => void }) {
  return (
    <section className="max-h-[20%] shrink-0 overflow-y-auto border-b border-zinc-200 bg-zinc-50 px-4 py-2.5 dark:border-zinc-800 dark:bg-zinc-900/50">
      <h2 className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">Pinned</h2>
      {pins.length === 0 ? (
        <p className="mt-1 text-xs text-zinc-400">Pin cards or notes to keep them here.</p>
      ) : (
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {pins.map((p) => (
            <span
              key={p.id}
              className="group inline-flex animate-card-in items-center gap-1 rounded-full border border-zinc-200 bg-white py-0.5 pr-1 pl-3 text-xs dark:border-zinc-700 dark:bg-zinc-900"
            >
              {p.text}
              <button
                onClick={() => onUnpin(p.id)}
                title="Unpin"
                className="rounded-full px-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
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
