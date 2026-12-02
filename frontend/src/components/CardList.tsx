import { useFollowScroll } from '../lib/useFollowScroll'
import type { Card } from '../lib/types'
import { CardItem } from './CardItem'

export function CardList({ cards, onPin }: { cards: Card[]; onPin: (text: string) => void }) {
  const { ref, onScroll } = useFollowScroll<HTMLDivElement>(cards)

  return (
    <section ref={ref} onScroll={onScroll} className="min-h-0 flex-1 overflow-y-auto px-3 py-1">
      {cards.length === 0 ? (
        <p className="mt-10 text-center text-[13px] text-ios-gray">Suggestions and research will appear here.</p>
      ) : (
        cards.map((c) => <CardItem key={c.id} card={c} onPin={onPin} />)
      )}
    </section>
  )
}
