// ── 구독/요금제 관리 (localStorage 기반) ──

const SUB_KEY = 'mt-subscription'
const USAGE_KEY = 'mt-daily-usage-v2'

export type PlanType = 'free' | 'pro'

export interface Subscription {
  plan: PlanType
  activatedAt: number | null
  expiresAt: number | null // null = 영구(무료)
}

export interface DailyUsageV2 {
  date: string
  photoSolves: number
  practiceProblems: number
  chatMessages: number
  wolframQueries: number
}

// ── 무료 제한 ──
export const FREE_LIMITS = {
  dailyPhotoSolves: 5,
  dailyPracticeProblems: 10,
  dailyChatMessages: 20,
  dailyWolframQueries: 3,
  stepByStepDetail: false, // Pro만
  unlimitedPhotoSolve: false,
} as const

export const PRO_FEATURES = {
  dailyPhotoSolves: Infinity,
  dailyPracticeProblems: Infinity,
  dailyChatMessages: Infinity,
  dailyWolframQueries: Infinity,
  stepByStepDetail: true,
  unlimitedPhotoSolve: true,
} as const

function today(): string {
  return new Date().toISOString().split('T')[0]
}

// ── 구독 상태 ──
export function getSubscription(): Subscription {
  if (typeof window === 'undefined') return { plan: 'free', activatedAt: null, expiresAt: null }
  try {
    const raw = localStorage.getItem(SUB_KEY)
    if (!raw) return { plan: 'free', activatedAt: null, expiresAt: null }
    const sub = JSON.parse(raw)
    // 만료 체크
    if (sub.plan === 'pro' && sub.expiresAt && Date.now() > sub.expiresAt) {
      sub.plan = 'free'
      localStorage.setItem(SUB_KEY, JSON.stringify(sub))
    }
    return sub
  } catch {
    return { plan: 'free', activatedAt: null, expiresAt: null }
  }
}

export function isPro(): boolean {
  return getSubscription().plan === 'pro'
}

// ── 일일 사용량 ──
export function getDailyUsageV2(): DailyUsageV2 {
  if (typeof window === 'undefined') return { date: today(), photoSolves: 0, practiceProblems: 0, chatMessages: 0, wolframQueries: 0 }
  try {
    const raw = localStorage.getItem(USAGE_KEY)
    if (!raw) return { date: today(), photoSolves: 0, practiceProblems: 0, chatMessages: 0, wolframQueries: 0 }
    const usage = JSON.parse(raw)
    if (usage.date !== today()) {
      return { date: today(), photoSolves: 0, practiceProblems: 0, chatMessages: 0, wolframQueries: 0 }
    }
    return usage
  } catch {
    return { date: today(), photoSolves: 0, practiceProblems: 0, chatMessages: 0, wolframQueries: 0 }
  }
}

function saveDailyUsage(usage: DailyUsageV2): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(USAGE_KEY, JSON.stringify(usage))
}

// ── 사용량 체크 ──
export function canUseFeature(feature: 'photoSolves' | 'practiceProblems' | 'chatMessages' | 'wolframQueries'): boolean {
  if (isPro()) return true
  const usage = getDailyUsageV2()
  const limit = FREE_LIMITS[`daily${feature.charAt(0).toUpperCase() + feature.slice(1)}` as keyof typeof FREE_LIMITS]
  if (typeof limit === 'boolean') return limit
  return (usage[feature] as number) < (limit as number)
}

export function getRemainingUses(feature: 'photoSolves' | 'practiceProblems' | 'chatMessages' | 'wolframQueries'): number {
  if (isPro()) return Infinity
  const usage = getDailyUsageV2()
  const limitKey = `daily${feature.charAt(0).toUpperCase() + feature.slice(1)}` as keyof typeof FREE_LIMITS
  const limit = FREE_LIMITS[limitKey]
  if (typeof limit === 'boolean') return limit ? Infinity : 0
  return Math.max(0, (limit as number) - (usage[feature] as number))
}

export function incrementUsage(feature: 'photoSolves' | 'practiceProblems' | 'chatMessages' | 'wolframQueries'): DailyUsageV2 {
  const usage = getDailyUsageV2()
  usage.date = today()
  ;(usage[feature] as number)++
  saveDailyUsage(usage)
  return usage
}

// ── 요금제 정보 ──
export const PLANS = [
  {
    id: 'free' as PlanType,
    name: '무료',
    price: 0,
    priceLabel: '₩0',
    period: '',
    features: [
      '하루 5문제 사진 풀이',
      '하루 10문제 연습문제',
      '기본 풀이 제공',
      '오답 노트',
      '학습 진도 추적',
    ],
    limitations: [
      '단계별 상세 풀이 제한',
      'Wolfram Alpha 하루 3회',
    ],
  },
  {
    id: 'pro' as PlanType,
    name: 'Pro',
    price: 9900,
    priceLabel: '₩9,900',
    period: '/월',
    badge: '인기',
    features: [
      '무제한 사진 풀이 📸',
      '무제한 연습문제 ✏️',
      '단계별 상세 풀이 📝',
      'Wolfram Alpha 무제한 🔬',
      '오답 노트 + AI 복습 추천',
      '학습 분석 리포트 📊',
      '광고 없음',
      '우선 서버 응답',
    ],
    limitations: [],
  },
] as const
