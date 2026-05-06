import { BADGES, BadgeDef, xpForLevel, MAX_LEVEL } from './constants'

// ── 타입 ──
export interface UserStats {
  xp: number
  level: number
  totalSolved: number
  photoSolved: number
  speedSolve: number // 5분 이내 해결 횟수
  practiceCompleted: number
  streak: number
  lastActiveDate: string // YYYY-MM-DD
  earnedBadges: string[] // badge ids
  dailyUsage: { date: string; count: number }
}

const STATS_KEY = 'mt-stats'

function today(): string {
  return new Date().toISOString().split('T')[0]
}

// ── 기본값 ──
function defaultStats(): UserStats {
  return {
    xp: 0,
    level: 1,
    totalSolved: 0,
    photoSolved: 0,
    speedSolve: 0,
    practiceCompleted: 0,
    streak: 0,
    lastActiveDate: '',
    earnedBadges: [],
    dailyUsage: { date: today(), count: 0 },
  }
}

// ── 로드/저장 ──
export function getStats(): UserStats {
  if (typeof window === 'undefined') return defaultStats()
  try {
    const raw = localStorage.getItem(STATS_KEY)
    if (!raw) return defaultStats()
    return { ...defaultStats(), ...JSON.parse(raw) }
  } catch {
    return defaultStats()
  }
}

export function saveStats(stats: UserStats): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(STATS_KEY, JSON.stringify(stats))
}

// ── XP 추가 & 레벨 계산 ──
export function addXP(amount: number): { stats: UserStats; leveledUp: boolean; newBadges: BadgeDef[] } {
  const stats = getStats()
  stats.xp += amount

  // 레벨 계산
  let leveledUp = false
  while (stats.level < MAX_LEVEL && stats.xp >= xpForLevel(stats.level + 1)) {
    stats.level++
    leveledUp = true
  }

  // 배지 체크
  const newBadges = checkNewBadges(stats)

  saveStats(stats)
  return { stats, leveledUp, newBadges }
}

// ── 스트릭 업데이트 ──
export function updateStreak(): UserStats {
  const stats = getStats()
  const t = today()

  if (stats.lastActiveDate === t) {
    // 이미 오늘 활동함
    return stats
  }

  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  const yesterdayStr = yesterday.toISOString().split('T')[0]

  if (stats.lastActiveDate === yesterdayStr) {
    stats.streak++
  } else if (stats.lastActiveDate !== t) {
    stats.streak = 1
  }

  stats.lastActiveDate = t
  saveStats(stats)
  return stats
}

// ── 문제 해결 기록 ──
export function recordSolve(opts: {
  isPhoto?: boolean
  isSpeedSolve?: boolean
  xpAmount?: number
}): { stats: UserStats; leveledUp: boolean; newBadges: BadgeDef[] } {
  const stats = getStats()
  stats.totalSolved++
  if (opts.isPhoto) stats.photoSolved++
  if (opts.isSpeedSolve) stats.speedSolve++

  // 스트릭 업데이트
  const t = today()
  if (stats.lastActiveDate !== t) {
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    const yesterdayStr = yesterday.toISOString().split('T')[0]
    stats.streak = stats.lastActiveDate === yesterdayStr ? stats.streak + 1 : 1
    stats.lastActiveDate = t
  }

  // XP 추가
  const xp = opts.xpAmount || 20
  stats.xp += xp
  let leveledUp = false
  while (stats.level < MAX_LEVEL && stats.xp >= xpForLevel(stats.level + 1)) {
    stats.level++
    leveledUp = true
  }

  const newBadges = checkNewBadges(stats)
  saveStats(stats)
  return { stats, leveledUp, newBadges }
}

// ── 연습문제 완료 기록 ──
export function recordPractice(count: number = 1): { stats: UserStats; leveledUp: boolean; newBadges: BadgeDef[] } {
  const stats = getStats()
  stats.practiceCompleted += count

  const newBadges = checkNewBadges(stats)
  saveStats(stats)
  return { stats, leveledUp: false, newBadges }
}

// ── 배지 체크 ──
function checkNewBadges(stats: UserStats): BadgeDef[] {
  const newBadges: BadgeDef[] = []

  for (const badge of BADGES) {
    if (stats.earnedBadges.includes(badge.id)) continue

    let value = 0
    switch (badge.condition) {
      case 'totalSolved': value = stats.totalSolved; break
      case 'photoSolved': value = stats.photoSolved; break
      case 'speedSolve': value = stats.speedSolve; break
      case 'practiceCompleted': value = stats.practiceCompleted; break
      case 'streak': value = stats.streak; break
      case 'level': value = stats.level; break
    }

    if (value >= badge.threshold) {
      stats.earnedBadges.push(badge.id)
      newBadges.push(badge)
    }
  }

  return newBadges
}

// ── 일일 사용량 ──
export function getDailyUsage(): number {
  const stats = getStats()
  const t = today()
  if (stats.dailyUsage.date !== t) return 0
  return stats.dailyUsage.count
}

export function incrementDailyUsage(): number {
  const stats = getStats()
  const t = today()
  if (stats.dailyUsage.date !== t) {
    stats.dailyUsage = { date: t, count: 1 }
  } else {
    stats.dailyUsage.count++
  }
  saveStats(stats)
  return stats.dailyUsage.count
}

// ── 레벨 진행률 ──
export function getLevelProgress(stats: UserStats): { current: number; next: number; percent: number } {
  const currentXP = xpForLevel(stats.level)
  const nextXP = stats.level < MAX_LEVEL ? xpForLevel(stats.level + 1) : stats.xp
  const range = nextXP - currentXP
  const progress = stats.xp - currentXP
  return {
    current: progress,
    next: range,
    percent: range > 0 ? Math.min((progress / range) * 100, 100) : 100,
  }
}

// ── 레벨 타이틀 ──
export function getLevelTitle(level: number): string {
  if (level <= 3) return '수학 새싹'
  if (level <= 6) return '수학 탐험가'
  if (level <= 10) return '수학 도전자'
  if (level <= 15) return '수학 전사'
  if (level <= 20) return '수학 마법사'
  if (level <= 25) return '수학 현자'
  return '수학 대마왕'
}
