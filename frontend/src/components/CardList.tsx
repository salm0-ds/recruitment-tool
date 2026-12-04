import { useFollowScroll } from '../lib/useFollowScroll'
import type { Card } from '../lib/types'
import { CardItem } from './CardItem'

export function CardList({ cards, onPin }: { cards: Card[]; onPin: (text: string) => void }) {
  const { ref, onScroll } = useFollowScroll<HTMLDivElement>(cards)

  return (
    <section
      data-tour="cards"
      ref={ref}
      onScroll={onScroll}
      // soft fade where cards scroll under the top edge
      className="-mx-1 min-h-0 flex-1 space-y-2 overflow-y-auto px-1 py-1 [mask-image:linear-gradient(to_bottom,transparent,black_14px)]"
    >
      {cards.length === 0 ? (
        <p className="mt-12 text-center text-sm text-mute">Suggestions and research will appear here</p>
      ) : (
        cards.map((c) => <CardItem key={c.id} card={c} onPin={onPin} />)
      )}
    </section>
  )
}
