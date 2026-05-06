// ── 오답노트 관리 ──

export interface WrongNote {
  id: string
  question: string
  userAnswer: string
  correctAnswer: string
  explanation: string
  topic: string
  topicLabel: string
  difficulty: 'easy' | 'medium' | 'hard'
  grade: string
  createdAt: number
  reviewDates: number[] // timestamps of review attempts
  lastReviewAt: number | null
  retryCorrect: boolean | null // last retry result
}

const WRONG_NOTES_KEY = 'mt-wrong-notes'

export function getWrongNotes(): WrongNote[] {
  if (typeof window === 'undefined') return []
  try {
    return JSON.parse(localStorage.getItem(WRONG_NOTES_KEY) || '[]')
  } catch {
    return []
  }
}

function saveWrongNotes(notes: WrongNote[]): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(WRONG_NOTES_KEY, JSON.stringify(notes))
}

export function addWrongNote(note: Omit<WrongNote, 'id' | 'reviewDates' | 'lastReviewAt' | 'retryCorrect'>): WrongNote {
  const notes = getWrongNotes()
  const newNote: WrongNote = {
    ...note,
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    reviewDates: [],
    lastReviewAt: null,
    retryCorrect: null,
  }
  notes.unshift(newNote)
  // max 200 notes
  if (notes.length > 200) notes.pop()
  saveWrongNotes(notes)
  return newNote
}

export function deleteWrongNote(id: string): void {
  const notes = getWrongNotes().filter((n) => n.id !== id)
  saveWrongNotes(notes)
}

export function recordReview(id: string, correct: boolean): void {
  const notes = getWrongNotes()
  const note = notes.find((n) => n.id === id)
  if (!note) return
  note.reviewDates.push(Date.now())
  note.lastReviewAt = Date.now()
  note.retryCorrect = correct
  saveWrongNotes(notes)
}

export function clearWrongNotes(): void {
  saveWrongNotes([])
}

// ── 필터 ──
export function filterByTopic(notes: WrongNote[], topic: string): WrongNote[] {
  return notes.filter((n) => n.topic === topic)
}

export function filterByDifficulty(notes: WrongNote[], difficulty: string): WrongNote[] {
  return notes.filter((n) => n.difficulty === difficulty)
}

export function filterByDate(notes: WrongNote[], days: number): WrongNote[] {
  const cutoff = Date.now() - days * 86400000
  return notes.filter((n) => n.createdAt >= cutoff)
}

// ── 복습 추천 ──
export function getReviewRecommendations(notes: WrongNote[]): WrongNote[] {
  const now = Date.now()
  const intervals = [3 * 86400000, 7 * 86400000, 14 * 86400000] // 3, 7, 14 days

  return notes.filter((note) => {
    // Never reviewed → recommend if older than 1 day
    if (note.reviewDates.length === 0) {
      return now - note.createdAt > 86400000
    }
    // Check if due for review based on interval
    const reviewCount = note.reviewDates.length
    const intervalIdx = Math.min(reviewCount - 1, intervals.length - 1)
    const nextReviewAt = (note.lastReviewAt || note.createdAt) + intervals[intervalIdx]
    return now >= nextReviewAt
  })
}

// ── 약점 분석 ──
export function getWeakTopics(notes: WrongNote[]): { topic: string; topicLabel: string; count: number }[] {
  const topicMap = new Map<string, { label: string; count: number }>()
  for (const note of notes) {
    const existing = topicMap.get(note.topic) || { label: note.topicLabel, count: 0 }
    existing.count++
    topicMap.set(note.topic, existing)
  }
  return Array.from(topicMap.entries())
    .map(([topic, data]) => ({ topic, topicLabel: data.label, count: data.count }))
    .sort((a, b) => b.count - a.count)
}
