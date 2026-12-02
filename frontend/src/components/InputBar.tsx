import { useState } from 'react'
import { PinIcon } from './CardItem'

export function InputBar({
  onResearch,
  onPin,
}: {
  onResearch: (text: string) => boolean
  onPin: (text: string) => boolean
}) {
  const [text, setText] = useState('')

  const submit = (action: (t: string) => boolean) => {
    const t = text.trim()
    if (t && action(t)) setText('')
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        submit(onResearch)
      }}
      className="flex items-center gap-2 border-t border-zinc-200 px-3 py-2.5 dark:border-zinc-800"
    >
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Research something, or pin a note…"
        className="min-w-0 flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-sm outline-none placeholder:text-zinc-400 focus:border-zinc-400 focus:bg-white dark:border-zinc-800 dark:bg-zinc-900 dark:focus:border-zinc-600 dark:focus:bg-zinc-900"
      />
      <button
        type="button"
        onClick={() => submit(onPin)}
        title="Pin as a note"
        className="rounded-xl p-2.5 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
      >
        <PinIcon />
      </button>
      <button
        type="submit"
        title="Research (Enter)"
        className="rounded-xl bg-zinc-900 p-2.5 text-white transition-colors hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
      >
        <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </button>
    </form>
  )
}
