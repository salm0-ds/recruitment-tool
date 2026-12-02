import type { Card, CardKind } from '../lib/types'
import { Icon } from './icons'

const KIND: Record<CardKind, { text: string; bg: string }> = {
  question: { text: 'text-q', bg: 'bg-q/10' },
  fact: { text: 'text-f', bg: 'bg-f/10' },
  concern: { text: 'text-c', bg: 'bg-c/10' },
  tip: { text: 'text-t', bg: 'bg-t/10' },
  research: { text: 'text-r', bg: 'bg-r/10' },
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
  if (!r) return <p className="text-mute">{card.text}</p>
  return (
    <>
      <p className="text-lg leading-tight font-medium">{r.title}</p>
      <p className="mt-1 text-ink/80">{r.summary}</p>
      {r.facts.length > 0 && (
        <ul className="mt-2 space-y-1">
          {r.facts.map((f, i) => (
            <li key={i} className="flex gap-2 text-ink/80">
              <span className="mt-2 size-1 shrink-0 rounded-full bg-r/60" />
              {f}
            </li>
          ))}
        </ul>
      )}
      {r.sources.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {r.sources.map((url) => (
            <a
              key={url}
              href={url}
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-1 rounded-full bg-white/80 px-2.5 py-1 text-xs text-mute transition hover:text-ink"
            >
              {hostname(url)} <Icon name="external" className="size-3" />
            </a>
          ))}
        </div>
      )}
    </>
  )
}

export function CardItem({ card, onPin }: { card: Card; onPin: (text: string) => void }) {
  const research = card.kind === 'research'
  const searching = research && card.status === 'searching'
  const failed = card.status?.startsWith('failed')
  const style = failed ? KIND.concern : KIND[card.kind]
  const label = !research ? card.kind : searching ? 'Researching…' : failed ? 'Research failed' : 'Research'
  const pinText = card.result ? `${card.result.title}: ${card.result.summary}` : card.text

  return (
    <article
      className={`group animate-card-in rounded-3xl border border-white/80 px-4 py-3 shadow-soft ${
        // research results get a soft gradient, like the highlighted tiles in the references
        research && card.result ? 'bg-gradient-to-br from-violet-100/90 via-white/90 to-sky-100/90' : 'bg-white/85'
      }`}
    >
      <div className="flex items-center gap-2.5">
        <span className={`flex size-7 items-center justify-center rounded-full ${style.bg} ${style.text} ${searching ? 'animate-pulse' : ''}`}>
          <Icon name={card.kind} className="size-4" />
        </span>
        <span className="text-sm text-mute capitalize">{label}</span>
        {card.requested_by === 'recruiter' && <span className="text-xs text-mute/70">· by you</span>}
        <button
          onClick={() => onPin(pinText)}
          title="Pin"
          className="ml-auto flex size-8 items-center justify-center rounded-full text-mute opacity-50 transition group-hover:bg-white group-hover:opacity-100 hover:text-ink focus:opacity-100"
        >
          <Icon name="pin" className="size-3.5" />
        </button>
      </div>
      <div className="mt-1.5 text-[15px] leading-snug">{research ? <ResearchBody card={card} /> : <p>{card.text}</p>}</div>
    </article>
  )
}
