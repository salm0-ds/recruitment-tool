// All live meeting state: audio capture, the WebSocket to the backend, and what it sends back.
import { useCallback, useRef, useState } from 'react'
import { startCapture, type Capture, type Source } from './audio'
import { WS_URL } from './config'
import type { Card, Line, LogEntry, Pin, ServerMessage, Speaker } from './types'

export type Status = 'idle' | 'connecting' | 'live'

export function useMeeting() {
  const [status, setStatus] = useState<Status>('idle')
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [lines, setLines] = useState<Line[]>([])
  const [interim, setInterim] = useState<Partial<Record<Speaker, string>>>({})
  const [cards, setCards] = useState<Card[]>([])
  const [pins, setPins] = useState<Pin[]>([])
  const [logs, setLogs] = useState<LogEntry[]>([{ text: 'Ready', error: false }])

  const ws = useRef<WebSocket | null>(null)
  const capture = useRef<Capture | null>(null)

  const log = useCallback((text: string, error = false) => {
    setLogs((l) => [...l, { text, error }])
  }, [])

  const stop = useCallback(() => {
    const socket = ws.current
    ws.current = null
    if (socket?.readyState === WebSocket.OPEN) {
      socket.send('stop')
      socket.close()
    }
    capture.current?.stop()
    capture.current = null
    setStatus('idle')
    setStartedAt(null)
    setInterim({})
  }, [])

  const onMessage = useCallback(
    (msg: ServerMessage) => {
      switch (msg.type) {
        case 'transcript':
          if (msg.is_final) {
            setLines((l) => [...l, { speaker: msg.speaker, text: msg.text }])
            setInterim((i) => ({ ...i, [msg.speaker]: '' }))
          } else {
            setInterim((i) => ({ ...i, [msg.speaker]: msg.text }))
          }
          break
        case 'card': // new card, or a research card getting its result
          setCards((cs) =>
            cs.some((c) => c.id === msg.card.id) ? cs.map((c) => (c.id === msg.card.id ? msg.card : c)) : [...cs, msg.card],
          )
          break
        case 'pins':
          setPins(msg.pins)
          break
        case 'error':
          log('Error: ' + msg.error, true)
          break
      }
    },
    [log],
  )

  const start = useCallback(
    async (source: Source) => {
      setStatus('connecting')
      setLines([])
      setInterim({})
      setCards([])
      setPins([])
      try {
        capture.current = await startCapture(
          source,
          (pcm) => ws.current?.readyState === WebSocket.OPEN && ws.current.send(pcm),
          stop,
          log,
        )
      } catch (e) {
        log('Error: ' + (e as Error).message, true)
        stop()
        return
      }

      const socket = new WebSocket(WS_URL)
      socket.binaryType = 'arraybuffer'
      socket.onopen = () => {
        setStatus('live')
        setStartedAt(Date.now())
        log('Connected')
      }
      socket.onmessage = (e) => onMessage(JSON.parse(e.data))
      socket.onerror = () => log('Could not reach the backend at ' + WS_URL, true)
      socket.onclose = () => {
        if (ws.current === socket) {
          log('Disconnected')
          stop()
        }
      }
      ws.current = socket
    },
    [log, onMessage, stop],
  )

  const send = useCallback(
    (command: object) => {
      if (ws.current?.readyState !== WebSocket.OPEN) {
        log('Start Mic or Meeting first.', true)
        return false
      }
      ws.current.send(JSON.stringify(command))
      return true
    },
    [log],
  )

  return {
    status,
    startedAt,
    lines,
    interim,
    cards,
    pins,
    logs,
    start,
    stop,
    research: (text: string) => send({ research: text }),
    pin: (text: string) => send({ pin: text }),
    unpin: (id: number) => send({ unpin: id }),
  }
}
