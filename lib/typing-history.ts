import { apiFetch } from "@/lib/api"

export type TypingResult = {
  id: string
  mode: "timed" | "practice"
  duration: number
  wpm: number
  rawWpm: number
  accuracy: number
  correctCharacters: number
  incorrectCharacters: number
  totalCharacters: number
  category?: string
  difficulty?: string
  createdAt: string
}

export function listTypingHistory() {
  return apiFetch<{ items: TypingResult[] }>("/api/v1/typing-history", { query: { limit: 100 } })
}

export function saveTypingResult(result: Omit<TypingResult, "id" | "createdAt">) {
  return apiFetch<TypingResult>("/api/v1/typing-history", { method: "POST", body: result })
}
