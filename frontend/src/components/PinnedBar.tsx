import type { Pin } from '../lib/types'

export function PinnedBar({ pins, onUnpin }: { pins: Pin[]; onUnpin: (id: number) => void }) {
  return (
    <section className="max-h-[25%] shrink-0 overflow-y-auto border-b border-ios-line px-4 py-2">
      <h2 className="text-[11px] font-semibold tracking-wide text-ios-gray uppercase">Pinned</h2>
      {pins.length === 0 ? (
        <p className="mt-0.5 text-[13px] text-ios-gray">Pin cards or notes to keep them here.</p>
      ) : (
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {pins.map((p) => (
            <span
              key={p.id}
              className="inline-flex animate-card-in items-center gap-0.5 rounded-full bg-ios-fill py-1 pr-1 pl-3 text-[13px]"
            >
              {p.text}
              <button
                onClick={() => onUnpin(p.id)}
                title="Unpin"
                className="flex size-5 items-center justify-center rounded-full text-ios-gray transition hover:bg-black/5 hover:text-black"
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
