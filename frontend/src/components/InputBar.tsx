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
    // Floating dock, like the bottom toolbars in the references
    <form
      data-tour="input"
      onSubmit={(e) => {
        e.preventDefault()
        submit(onResearch)
      }}
      className="flex shrink-0 items-center gap-1.5 rounded-full border border-white/80 bg-white/80 p-1.5 shadow-soft backdrop-blur-xl"
    >
      <button
        type="button"
        onClick={() => submit(onPin)}
        title="Pin as a note"
        className="flex size-10 shrink-0 items-center justify-center rounded-full text-mute transition hover:bg-soft hover:text-ink active:scale-95"
      >
        <Icon name="pin" />
      </button>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Research something, or pin a note"
        className="min-w-0 flex-1 bg-transparent px-1 text-[15px] outline-none placeholder:text-mute"
      />
      <button
        type="submit"
        title="Research (Enter)"
        disabled={!text.trim()}
        className="flex size-10 shrink-0 items-center justify-center accent rounded-full transition active:scale-95 disabled:bg-none disabled:bg-soft disabled:text-mute disabled:shadow-none"
      >
        <Icon name="send" />
      </button>
    </form>
  )
}
