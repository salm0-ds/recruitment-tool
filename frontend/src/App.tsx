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
    <main className="mx-auto flex h-dvh max-w-2xl flex-col bg-white shadow-sm sm:border-x sm:border-zinc-200 dark:bg-zinc-950 dark:sm:border-zinc-800">
      <TopBar status={m.status} startedAt={m.startedAt} onStart={m.start} onStop={m.stop} />
      <Transcript lines={m.lines} interim={m.interim} />
      <PinnedBar pins={m.pins} onUnpin={m.unpin} />
      <CardList cards={m.cards} onPin={m.pin} />
      <InputBar onResearch={m.research} onPin={m.pin} />
      <LogBar logs={m.logs} />
    </main>
  )
}
