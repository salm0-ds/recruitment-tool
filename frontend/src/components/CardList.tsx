import { useFollowScroll } from '../lib/useFollowScroll'
import type { Card } from '../lib/types'
import { CardItem } from './CardItem'

export function CardList({ cards, onPin }: { cards: Card[]; onPin: (text: string) => void }) {
  const { ref, onScroll } = useFollowScroll<HTMLDivElement>(cards)

  return (
    <section ref={ref} onScroll={onScroll} className="min-h-0 flex-1 overflow-y-auto px-2 py-2">
      {cards.length === 0 ? (
        <p className="mt-10 text-center text-xs text-zinc-400">Suggestions and research will appear here.</p>
      ) : (
        cards.map((c) => <CardItem key={c.id} card={c} onPin={onPin} />)
      )}
    </section>
  )
}
