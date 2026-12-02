// Keeps a scrollable section pinned to its newest (bottom) item, unless the user scrolled up to read.
import { useEffect, useLayoutEffect, useRef } from 'react'

export function useFollowScroll<T extends HTMLElement>(content: unknown) {
  const ref = useRef<T>(null)
  const atBottom = useRef(true)

  const onScroll = () => {
    const el = ref.current
    if (el) atBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40
  }

  // New content: jump to the bottom if we were already there.
  useLayoutEffect(() => {
    const el = ref.current
    if (el && atBottom.current) el.scrollTop = el.scrollHeight
  }, [content])

  // The section can also shrink (e.g. the pinned strip grows): stay at the bottom.
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(() => {
      if (atBottom.current) el.scrollTop = el.scrollHeight
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return { ref, onScroll }
}
