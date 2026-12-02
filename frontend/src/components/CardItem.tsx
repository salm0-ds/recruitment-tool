import type { Card, CardKind } from '../lib/types'

const KIND: Record<CardKind, { bar: string; label: string }> = {
  question: { bar: 'bg-emerald-500', label: 'text-emerald-600 dark:text-emerald-400' },
  fact: { bar: 'bg-sky-500', label: 'text-sky-600 dark:text-sky-400' },
  concern: { bar: 'bg-rose-500', label: 'text-rose-600 dark:text-rose-400' },
  tip: { bar: 'bg-amber-500', label: 'text-amber-600 dark:text-amber-400' },
  research: { bar: 'bg-violet-500', label: 'text-violet-600 dark:text-violet-400' },
}

function hostname(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

function ResearchBody({ card }: { card: Card }) {
  const r = card.result
  if (!r) {
    return <p className="text-zinc-500">{card.text}</p>
  }
  return (
    <>
      <p>
        <span className="font-semibold">{r.title}</span> <span className="text-zinc-600 dark:text-zinc-300">{r.summary}</span>
      </p>
      {r.facts.length > 0 && (
        <ul className="mt-1 list-disc space-y-0.5 pl-4 text-zinc-600 marker:text-zinc-300 dark:text-zinc-300 dark:marker:text-zinc-600">
          {r.facts.map((f, i) => (
            <li key={i}>{f}</li>
          ))}
        </ul>
      )}
      {r.sources.length > 0 && (
        <div className="mt-1 flex flex-wrap gap-x-3 text-[11px]">
          {r.sources.map((url) => (
            <a key={url} href={url} target="_blank" rel="noopener" className="text-violet-600 hover:underline dark:text-violet-400">
              {hostname(url)}
            </a>
          ))}
        </div>
      )}
    </>
  )
}

export function CardItem({ card, onPin }: { card: Card; onPin: (text: string) => void }) {
  const style = KIND[card.kind]
  const searching = card.kind === 'research' && card.status === 'searching'
  const failed = card.status?.startsWith('failed')
  const label =
    card.kind !== 'research' ? card.kind : searching ? 'researching' : failed ? 'research failed' : 'research'
  const pinText = card.result ? `${card.result.title}: ${card.result.summary}` : card.text

  return (
    <article className="group flex animate-card-in gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-900">
      <span className={`w-0.5 shrink-0 rounded-full ${style.bar} ${searching ? 'animate-pulse' : ''}`} />
      <div className="min-w-0 flex-1 text-sm leading-snug">
        <div className={`mb-0.5 text-[10px] font-bold tracking-wider uppercase ${failed ? 'text-rose-500' : style.label}`}>
          {label}
          {card.requested_by === 'recruiter' && <span className="ml-1 font-medium text-zinc-400 normal-case">· by you</span>}
        </div>
        {card.kind === 'research' ? <ResearchBody card={card} /> : <p>{card.text}</p>}
      </div>
      <button
        onClick={() => onPin(pinText)}
        title="Pin"
        className="self-start rounded-md p-1 text-zinc-400 opacity-30 transition-opacity group-hover:opacity-100 hover:bg-zinc-200 hover:text-zinc-700 focus:opacity-100 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
      >
        <PinIcon />
      </button>
    </article>
  )
}

export function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 17v5" />
      <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
    </svg>
  )
}
