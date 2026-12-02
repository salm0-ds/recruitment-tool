import type { Card, CardKind } from '../lib/types'
import { Icon } from './icons'

const KIND: Record<CardKind, string> = {
  question: 'text-q',
  fact: 'text-f',
  concern: 'text-c',
  tip: 'text-t',
  research: 'text-r',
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
      <p className="font-semibold">{r.title}</p>
      <p className="text-zinc-700">{r.summary}</p>
      {r.facts.length > 0 && (
        <ul className="mt-1 space-y-0.5 text-zinc-700">
          {r.facts.map((f, i) => (
            <li key={i} className="flex gap-2">
              <span className="mt-[0.55em] size-1 shrink-0 rounded-full bg-r" />
              {f}
            </li>
          ))}
        </ul>
      )}
      {r.sources.length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-1">
          {r.sources.map((url) => (
            <a
              key={url}
              href={url}
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-0.5 rounded-md bg-zinc-100 px-1.5 py-0.5 font-mono text-[11px] text-mute transition hover:text-ink"
            >
              {hostname(url)} <Icon name="external" className="size-2.5" />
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
  const color = failed ? KIND.concern : KIND[card.kind]
  const label = !research ? card.kind : searching ? 'researching…' : failed ? 'research failed' : 'research'
  const pinText = card.result ? `${card.result.title}: ${card.result.summary}` : card.text

  return (
    <article className="group animate-card-in rounded-xl border border-zinc-200 bg-white px-3 py-2.5">
      <div className={`flex items-center gap-1.5 ${color}`}>
        <Icon name={card.kind} className={`size-3.5 ${searching ? 'animate-pulse' : ''}`} />
        <span className="text-[11px] font-medium tracking-wider uppercase">{label}</span>
        {card.requested_by === 'recruiter' && <span className="text-[11px] text-mute">· by you</span>}
        <button
          onClick={() => onPin(pinText)}
          title="Pin"
          className="-my-1 -mr-1 ml-auto flex size-7 items-center justify-center rounded-md text-mute opacity-40 transition group-hover:opacity-100 hover:bg-zinc-100 hover:text-ink focus:opacity-100"
        >
          <Icon name="pin" className="size-3.5" />
        </button>
      </div>
      <div className="mt-1 text-sm leading-snug">{research ? <ResearchBody card={card} /> : <p>{card.text}</p>}</div>
    </article>
  )
}
