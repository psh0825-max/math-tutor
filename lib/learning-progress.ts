// ── 학습 진도 & 오답 노트 통합 관리 ──

const PROGRESS_KEY = 'mt-learning-progress'
const DAILY_LOG_KEY = 'mt-daily-log'

export interface LearningProgress {
  totalSolved: number
  totalCorrect: number
  streakDays: number
  lastStudyDate: string // YYYY-MM-DD
  topicStats: Record<string, TopicStat>
  dailyHistory: DailyRecord[]
  weeklyGoal: number // 주간 목표 문제 수
  achievements: string[]
}

export interface TopicStat {
  topicId: string
  topicLabel: string
  solved: number
  correct: number
  lastAttemptAt: number
  averageTimeSeconds: number
  difficulty: 'easy' | 'medium' | 'hard' // 최근 주로 푼 난이도
}

export interface DailyRecord {
  date: string // YYYY-MM-DD
  solved: number
  correct: number
  xpEarned: number
  timeSpentSeconds: number
  topics: string[]
}

function today(): string {
  return new Date().toISOString().split('T')[0]
}

function defaultProgress(): LearningProgress {
  return {
    totalSolved: 0,
    totalCorrect: 0,
    streakDays: 0,
    lastStudyDate: '',
    topicStats: {},
    dailyHistory: [],
    weeklyGoal: 20,
    achievements: [],
  }
}

// ── 로드/저장 ──
export function getProgress(): LearningProgress {
  if (typeof window === 'undefined') return defaultProgress()
  try {
    const raw = localStorage.getItem(PROGRESS_KEY)
    if (!raw) return defaultProgress()
    return { ...defaultProgress(), ...JSON.parse(raw) }
  } catch {
    return defaultProgress()
  }
}

export function saveProgress(progress: LearningProgress): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress))
}

// ── 문제 풀기 기록 ──
export function recordProblemSolved(opts: {
  topicId: string
  topicLabel: string
  correct: boolean
  difficulty: 'easy' | 'medium' | 'hard'
  timeSeconds: number
  xpEarned: number
}): LearningProgress {
  const progress = getProgress()
  const t = today()

  progress.totalSolved++
  if (opts.correct) progress.totalCorrect++

  // 토픽 통계 업데이트
  if (!progress.topicStats[opts.topicId]) {
    progress.topicStats[opts.topicId] = {
      topicId: opts.topicId,
      topicLabel: opts.topicLabel,
      solved: 0,
      correct: 0,
      lastAttemptAt: Date.now(),
      averageTimeSeconds: 0,
      difficulty: opts.difficulty,
    }
  }
  const ts = progress.topicStats[opts.topicId]
  ts.solved++
  if (opts.correct) ts.correct++
  ts.lastAttemptAt = Date.now()
  ts.averageTimeSeconds = Math.round(
    (ts.averageTimeSeconds * (ts.solved - 1) + opts.timeSeconds) / ts.solved
  )
  ts.difficulty = opts.difficulty

  // 일별 기록
  let dailyRecord = progress.dailyHistory.find(d => d.date === t)
  if (!dailyRecord) {
    dailyRecord = { date: t, solved: 0, correct: 0, xpEarned: 0, timeSpentSeconds: 0, topics: [] }
    progress.dailyHistory.push(dailyRecord)
  }
  dailyRecord.solved++
  if (opts.correct) dailyRecord.correct++
  dailyRecord.xpEarned += opts.xpEarned
  dailyRecord.timeSpentSeconds += opts.timeSeconds
  if (!dailyRecord.topics.includes(opts.topicId)) {
    dailyRecord.topics.push(opts.topicId)
  }

  // 스트릭 업데이트
  if (progress.lastStudyDate !== t) {
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    const yesterdayStr = yesterday.toISOString().split('T')[0]
    if (progress.lastStudyDate === yesterdayStr) {
      progress.streakDays++
    } else {
      progress.streakDays = 1
    }
    progress.lastStudyDate = t
  }

  // 히스토리 300일 제한
  if (progress.dailyHistory.length > 300) {
    progress.dailyHistory = progress.dailyHistory.slice(-300)
  }

  saveProgress(progress)
  return progress
}

// ── 정답률 계산 ──
export function getAccuracyRate(progress: LearningProgress): number {
  if (progress.totalSolved === 0) return 0
  return Math.round((progress.totalCorrect / progress.totalSolved) * 100)
}

// ── 단원별 정답률 (차트용) ──
export function getTopicAccuracyChart(progress: LearningProgress): {
  topicId: string
  topicLabel: string
  accuracy: number
  solved: number
}[] {
  return Object.values(progress.topicStats)
    .filter(ts => ts.solved > 0)
    .map(ts => ({
      topicId: ts.topicId,
      topicLabel: ts.topicLabel,
      accuracy: Math.round((ts.correct / ts.solved) * 100),
      solved: ts.solved,
    }))
    .sort((a, b) => a.accuracy - b.accuracy)
}

// ── 취약 단원 추천 ──
export function getWeakTopicsRecommendation(progress: LearningProgress): {
  topicId: string
  topicLabel: string
  accuracy: number
  recommendation: string
}[] {
  return Object.values(progress.topicStats)
    .filter(ts => ts.solved >= 3 && (ts.correct / ts.solved) < 0.6)
    .map(ts => ({
      topicId: ts.topicId,
      topicLabel: ts.topicLabel,
      accuracy: Math.round((ts.correct / ts.solved) * 100),
      recommendation: `${ts.topicLabel} 정답률 ${Math.round((ts.correct / ts.solved) * 100)}% — 복습이 필요해요!`,
    }))
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, 5)
}

// ── 주간 진도 ──
export function getWeeklyProgress(progress: LearningProgress): {
  solved: number
  goal: number
  percent: number
  daysActive: number
} {
  const now = new Date()
  const weekStart = new Date(now)
  weekStart.setDate(now.getDate() - now.getDay()) // Sunday start
  weekStart.setHours(0, 0, 0, 0)
  const weekStartStr = weekStart.toISOString().split('T')[0]

  const thisWeek = progress.dailyHistory.filter(d => d.date >= weekStartStr)
  const solved = thisWeek.reduce((sum, d) => sum + d.solved, 0)

  return {
    solved,
    goal: progress.weeklyGoal,
    percent: Math.min(Math.round((solved / progress.weeklyGoal) * 100), 100),
    daysActive: thisWeek.length,
  }
}

// ── 연속 학습일 계산 ──
export function getConsecutiveDays(progress: LearningProgress): number {
  if (progress.dailyHistory.length === 0) return 0

  const sorted = [...progress.dailyHistory]
    .sort((a, b) => b.date.localeCompare(a.date))

  const t = today()
  if (sorted[0].date !== t) {
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    if (sorted[0].date !== yesterday.toISOString().split('T')[0]) {
      return 0
    }
  }

  let streak = 1
  for (let i = 0; i < sorted.length - 1; i++) {
    const current = new Date(sorted[i].date)
    const prev = new Date(sorted[i + 1].date)
    const diffDays = Math.round((current.getTime() - prev.getTime()) / 86400000)
    if (diffDays === 1) {
      streak++
    } else {
      break
    }
  }

  return streak
}

// ── 오늘의 학습 요약 ──
export function getTodaySummary(progress: LearningProgress): DailyRecord | null {
  return progress.dailyHistory.find(d => d.date === today()) || null
}

// ── 최근 7일 활동 ──
export function getLast7Days(progress: LearningProgress): DailyRecord[] {
  const result: DailyRecord[] = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const dateStr = d.toISOString().split('T')[0]
    const record = progress.dailyHistory.find(r => r.date === dateStr)
    result.push(record || { date: dateStr, solved: 0, correct: 0, xpEarned: 0, timeSpentSeconds: 0, topics: [] })
  }
  return result
}
