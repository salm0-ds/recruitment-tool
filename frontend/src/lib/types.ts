// Shapes of the messages the Python backend sends over the WebSocket.

export type Speaker = 'Me' | 'Client'

export interface Line {
  speaker: Speaker
  text: string
}

export type CardKind = 'question' | 'fact' | 'concern' | 'tip' | 'research'

export interface ResearchResult {
  title: string
  summary: string
  facts: string[]
  sources: string[]
}

export interface Card {
  id: number
  kind: CardKind
  text: string
  // research cards only
  status?: string // "searching" | "done" | "failed: ..."
  requested_by?: 'assistant' | 'recruiter'
  result?: ResearchResult
}

export interface Pin {
  id: number
  text: string
}

export type ServerMessage =
  | { type: 'transcript'; speaker: Speaker; text: string; is_final: boolean }
  | { type: 'card'; card: Card }
  | { type: 'pins'; pins: Pin[] }
  | { type: 'error'; error: string }

export interface LogEntry {
  text: string
  error: boolean
}
