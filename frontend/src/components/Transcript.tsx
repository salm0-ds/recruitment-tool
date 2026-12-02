import { useFollowScroll } from '../lib/useFollowScroll'
import type { Line, Speaker } from '../lib/types'

function Row({ speaker, text, interim }: { speaker: Speaker; text: string; interim?: boolean }) {
  // Client words stand out; my own lines are quieter.
  const tone = speaker === 'Client' ? 'text-black' : 'text-ios-gray'
  return (
    <p className={`${tone} ${interim ? 'opacity-50' : ''}`}>
      <span className="mr-1.5 font-semibold">{speaker}</span>
      {text}
    </p>
  )
}

export function Transcript({ lines, interim }: { lines: Line[]; interim: Partial<Record<Speaker, string>> }) {
  const { ref, onScroll } = useFollowScroll<HTMLDivElement>([lines, interim])

  return (
    <section
      ref={ref}
      onScroll={onScroll}
      className="h-[22%] shrink-0 overflow-y-auto border-b border-ios-line px-4 py-2 text-[13px] leading-relaxed"
    >
      <h2 className="mb-0.5 text-[11px] font-semibold tracking-wide text-ios-gray uppercase">Transcript</h2>
      {lines.length === 0 && !interim.Me && !interim.Client && (
        <p className="text-ios-gray">The conversation will appear here.</p>
      )}
      {lines.map((l, i) => (
        <Row key={i} {...l} />
      ))}
      {(['Me', 'Client'] as const).map((s) => interim[s] && <Row key={s} speaker={s} text={interim[s]!} interim />)}
    </section>
  )
}
