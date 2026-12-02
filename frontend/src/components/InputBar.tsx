import { useState } from 'react'
import { Icon } from './icons'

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
      className="flex shrink-0 items-center gap-1 rounded-xl border border-zinc-200 bg-white p-1 focus-within:border-zinc-400"
    >
      <button
        type="button"
        onClick={() => submit(onPin)}
        title="Pin as a note"
        className="flex size-8 shrink-0 items-center justify-center rounded-lg text-mute transition hover:bg-zinc-100 hover:text-ink active:scale-95"
      >
        <Icon name="pin" className="size-4" />
      </button>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Research something, or pin a note"
        className="min-w-0 flex-1 bg-transparent px-1 text-sm outline-none placeholder:text-zinc-400"
      />
      <button
        type="submit"
        title="Research (Enter)"
        disabled={!text.trim()}
        className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-ink text-white transition active:scale-95 disabled:bg-zinc-100 disabled:text-zinc-400"
      >
        <Icon name="send" className="size-4" />
      </button>
    </form>
  )
}
