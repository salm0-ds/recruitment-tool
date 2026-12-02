import { CardList } from './components/CardList'
import { InputBar } from './components/InputBar'
import { LogBar } from './components/LogBar'
import { PinnedBar } from './components/PinnedBar'
import { TopBar } from './components/TopBar'
import { Transcript } from './components/Transcript'
import { useMeeting } from './lib/useMeeting'

export default function App() {
  const m = useMeeting()

  return (
    // One column, full height, capped width so it doesn't stretch on wide screens.
    <main className="mx-auto flex h-dvh max-w-2xl flex-col bg-page sm:border-x sm:border-zinc-200">
      {/* Dark zone: what is being said */}
      <div className="flex shrink-0 flex-col bg-ink text-zinc-100">
        <TopBar status={m.status} startedAt={m.startedAt} onStart={m.start} onStop={m.stop} />
        <Transcript lines={m.lines} interim={m.interim} />
      </div>

      {/* Light zone: the assistant */}
      <div className="flex min-h-0 flex-1 flex-col gap-2 p-2.5">
        <PinnedBar pins={m.pins} onUnpin={m.unpin} />
        <CardList cards={m.cards} onPin={m.pin} />
        <InputBar onResearch={m.research} onPin={m.pin} />
        <LogBar logs={m.logs} />
      </div>
    </main>
  )
}
