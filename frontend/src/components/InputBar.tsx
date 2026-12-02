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
      className="flex items-center gap-2 border-t border-ios-line px-3 py-2"
    >
      <button
        type="button"
        onClick={() => submit(onPin)}
        title="Pin as a note"
        className="flex size-8 shrink-0 items-center justify-center rounded-full text-ios-gray transition hover:bg-ios-fill hover:text-black active:scale-95"
      >
        <PinIcon />
      </button>
      <div className="flex min-w-0 flex-1 items-center rounded-full bg-ios-fill py-1 pr-1 pl-4">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Research something, or pin a note"
          className="min-w-0 flex-1 bg-transparent py-1 text-[15px] outline-none placeholder:text-ios-gray"
        />
        <button
          type="submit"
          title="Research (Enter)"
          disabled={!text.trim()}
          className="flex size-7 shrink-0 items-center justify-center rounded-full bg-ios-blue text-white transition active:scale-95 disabled:bg-ios-line"
        >
          <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 19V5M5 12l7-7 7 7" />
          </svg>
        </button>
      </div>
    </form>
  )
}
