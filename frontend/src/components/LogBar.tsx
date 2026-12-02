import { useState } from 'react'
import type { LogEntry } from '../lib/types'

export function LogBar({ logs }: { logs: LogEntry[] }) {
  const [open, setOpen] = useState(false)
  const last = logs[logs.length - 1]

  return (
    <footer
      onClick={() => setOpen(!open)}
      title={open ? 'Click to collapse' : 'Click to see the full log'}
      className={`-mt-1 shrink-0 cursor-pointer px-1 font-mono text-[10px] ${last?.error ? 'text-c' : 'text-zinc-400'} ${
        open ? 'max-h-32 overflow-y-auto whitespace-pre-wrap' : 'truncate'
      }`}
    >
      {open ? logs.map((l) => l.text).join('\n') : last?.text}
    </footer>
  )
}
