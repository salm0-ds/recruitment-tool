import { CardList } from './components/CardList'
import { InputBar } from './components/InputBar'
import { LogBar } from './components/LogBar'
import { PinnedBar } from './components/PinnedBar'
import { TopBar } from './components/TopBar'
import { Transcript } from './components/Transcript'
import { useEffect } from 'react'
import { startTour } from './lib/tour'
import { useMeeting } from './lib/useMeeting'

export default function App() {
  const m = useMeeting()

  // Show the walkthrough every time the app opens.
  // (To show it only on someone's first visit, wrap this in:
  //  if (!localStorage.getItem('toured')) { localStorage.setItem('toured', '1'); ... })
  useEffect(() => {
    const t = setTimeout(startTour, 300) // let the layout settle first
    return () => clearTimeout(t)
  }, [])

  return (
    // One column, full height, capped width so it doesn't stretch on wide screens.
    <main className="mx-auto flex h-dvh max-w-2xl flex-col gap-2 px-2.5 pt-2.5 pb-1.5">
      <TopBar status={m.status} startedAt={m.startedAt} onStart={m.start} onStop={m.stop} />
      <Transcript lines={m.lines} interim={m.interim} />
      <PinnedBar pins={m.pins} onUnpin={m.unpin} />
      <CardList cards={m.cards} onPin={m.pin} />
      <InputBar onResearch={m.research} onPin={m.pin} />
      <LogBar logs={m.logs} />
    </main>
  )
}
