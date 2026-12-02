import type { Card, CardKind } from '../lib/types'

// Apple system colours per card type
const KIND: Record<CardKind, { dot: string; label: string }> = {
  question: { dot: 'bg-ios-green', label: 'text-ios-green' },
  fact: { dot: 'bg-ios-blue', label: 'text-ios-blue' },
  concern: { dot: 'bg-ios-red', label: 'text-ios-red' },
  tip: { dot: 'bg-ios-orange', label: 'text-ios-orange' },
  research: { dot: 'bg-ios-purple', label: 'text-ios-purple' },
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
    return <p className="text-ios-gray">{card.text}</p>
  }
  return (
    <>
      <p>
        <span className="font-semibold">{r.title}</span> {r.summary}
      </p>
      {r.facts.length > 0 && (
        <ul className="mt-1 list-disc space-y-0.5 pl-4 marker:text-ios-gray/50">
          {r.facts.map((f, i) => (
            <li key={i}>{f}</li>
          ))}
        </ul>
      )}
      {r.sources.length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-x-3 text-[12px]">
          {r.sources.map((url) => (
            <a key={url} href={url} target="_blank" rel="noopener" className="text-ios-blue hover:underline">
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
    card.kind !== 'research' ? card.kind : searching ? 'researching…' : failed ? 'research failed' : 'research'
  const pinText = card.result ? `${card.result.title}: ${card.result.summary}` : card.text

  return (
    <article className="group my-2 animate-card-in rounded-2xl bg-ios-fill px-3.5 py-2.5">
      <div className="flex items-center gap-1.5">
        <span className={`size-1.5 rounded-full ${failed ? 'bg-ios-red' : style.dot} ${searching ? 'animate-pulse' : ''}`} />
        <span className={`text-[11px] font-semibold tracking-wide uppercase ${failed ? 'text-ios-red' : style.label}`}>
          {label}
        </span>
        {card.requested_by === 'recruiter' && <span className="text-[11px] text-ios-gray">· by you</span>}
        <button
          onClick={() => onPin(pinText)}
          title="Pin"
          className="ml-auto -my-1 -mr-1.5 rounded-full p-1.5 text-ios-gray opacity-40 transition group-hover:opacity-100 hover:bg-black/5 hover:text-black focus:opacity-100"
        >
          <PinIcon />
        </button>
      </div>
      <div className="mt-0.5 text-[15px] leading-snug">
        {card.kind === 'research' ? <ResearchBody card={card} /> : <p>{card.text}</p>}
      </div>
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
