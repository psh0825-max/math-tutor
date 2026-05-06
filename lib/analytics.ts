// ── 학습 분석 ──

import { TOPICS } from './constants'

const PRACTICE_LOG_KEY = 'mt-practice-log'

export interface PracticeLogEntry {
  date: string // YYYY-MM-DD
  topic: string
  topicLabel: string
  grade: string
  correct: number
  total: number
  xpEarned: number
  timeSpent: number // seconds
}

function today(): string {
  return new Date().toISOString().split('T')[0]
}

export function getPracticeLogs(): PracticeLogEntry[] {
  if (typeof window === 'undefined') return []
  try {
    return JSON.parse(localStorage.getItem(PRACTICE_LOG_KEY) || '[]')
  } catch {
    return []
  }
}

function savePracticeLogs(logs: PracticeLogEntry[]): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(PRACTICE_LOG_KEY, JSON.stringify(logs))
}

export function logPractice(entry: Omit<PracticeLogEntry, 'date'>): void {
  const logs = getPracticeLogs()
  logs.push({ ...entry, date: today() })
  // Keep last 500 entries
  if (logs.length > 500) logs.splice(0, logs.length - 500)
  savePracticeLogs(logs)
}

// ── 주간 활동 데이터 (GitHub heatmap style) ──
export function getWeeklyActivity(): { date: string; count: number }[] {
  const logs = getPracticeLogs()
  const result: { date: string; count: number }[] = []
  
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const dateStr = d.toISOString().split('T')[0]
    const count = logs.filter((l) => l.date === dateStr).reduce((sum, l) => sum + l.total, 0)
    result.push({ date: dateStr, count })
  }
  
  return result
}

// ── 단원별 정답률 ──
export function getTopicAccuracy(grade: string): { topic: string; correct: number; total: number }[] {
  const logs = getPracticeLogs().filter((l) => l.grade === grade)
  const topics = TOPICS[grade] || []
  
  return topics.map((t) => {
    const topicLogs = logs.filter((l) => l.topic === t.id)
    const correct = topicLogs.reduce((sum, l) => sum + l.correct, 0)
    const total = topicLogs.reduce((sum, l) => sum + l.total, 0)
    return { topic: t.label, correct, total }
  }).filter((t) => t.total > 0)
}

// ── 총 학습 통계 ──
export function getTotalStudyStats(): { totalProblems: number; totalTime: number; avgAccuracy: number } {
  const logs = getPracticeLogs()
  const totalProblems = logs.reduce((sum, l) => sum + l.total, 0)
  const totalCorrect = logs.reduce((sum, l) => sum + l.correct, 0)
  const totalTime = logs.reduce((sum, l) => sum + l.timeSpent, 0)
  const avgAccuracy = totalProblems > 0 ? Math.round((totalCorrect / totalProblems) * 100) : 0
  
  return { totalProblems, totalTime, avgAccuracy }
}

// ── 약점 단원 (정답률 낮은 순) ──
export function getWeakTopicsFromLogs(grade: string): string[] {
  const accuracy = getTopicAccuracy(grade)
  return accuracy
    .filter((t) => t.total >= 3 && (t.correct / t.total) < 0.6)
    .sort((a, b) => (a.correct / a.total) - (b.correct / b.total))
    .map((t) => t.topic)
}

// ── 약점 단원 ID 반환 (practice에서 사용) ──
export function getWeakTopicIds(grade: string): { id: string; label: string; accuracy: number }[] {
  const logs = getPracticeLogs().filter((l) => l.grade === grade)
  const topics = TOPICS[grade] || []
  
  return topics
    .map((t) => {
      const topicLogs = logs.filter((l) => l.topic === t.id)
      const correct = topicLogs.reduce((sum, l) => sum + l.correct, 0)
      const total = topicLogs.reduce((sum, l) => sum + l.total, 0)
      const accuracy = total > 0 ? Math.round((correct / total) * 100) : -1
      return { id: t.id, label: t.label, accuracy, total }
    })
    .filter((t) => t.total >= 3 && t.accuracy < 60 && t.accuracy >= 0)
    .sort((a, b) => a.accuracy - b.accuracy)
}

// ── 추천 연습 토픽 (약점 우선 + 미시도 포함) ──
export function getRecommendedTopics(grade: string): { id: string; label: string; reason: string }[] {
  const logs = getPracticeLogs().filter((l) => l.grade === grade)
  const topics = TOPICS[grade] || []
  const result: { id: string; label: string; reason: string }[] = []

  // 1. 약점 단원 (정답률 60% 미만)
  const weakTopics = getWeakTopicIds(grade)
  weakTopics.forEach(t => {
    result.push({ id: t.id, label: t.label, reason: `정답률 ${t.accuracy}% — 복습 필요` })
  })

  // 2. 미시도 단원
  const attempted = new Set(logs.map(l => l.topic))
  topics.forEach(t => {
    if (!attempted.has(t.id) && !result.find(r => r.id === t.id)) {
      result.push({ id: t.id, label: t.label, reason: '아직 풀어보지 않은 단원' })
    }
  })

  return result.slice(0, 5)
}
