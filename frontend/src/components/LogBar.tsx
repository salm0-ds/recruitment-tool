import { useState } from 'react'
import type { LogEntry } from '../lib/types'

export function LogBar({ logs }: { logs: LogEntry[] }) {
  const [open, setOpen] = useState(false)
  const last = logs[logs.length - 1]

  return (
    <footer
      onClick={() => setOpen(!open)}
      title={open ? 'Click to collapse' : 'Click to see the full log'}
      className={`cursor-pointer border-t border-zinc-200 px-4 py-1 font-mono text-[11px] dark:border-zinc-800 ${
        last?.error ? 'text-rose-500' : 'text-zinc-400'
      } ${open ? 'max-h-32 overflow-y-auto whitespace-pre-wrap' : 'truncate'}`}
    >
      {open ? logs.map((l) => l.text).join('\n') : last?.text}
    </footer>
  )
}
