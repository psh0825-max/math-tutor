const CREDIT_KEY = 'mt-credits'
const CREDIT_EVENT = 'mt-credits-changed'

export type PlanId = 'free' | 'starter' | 'standard'

export interface CreditInfo {
  remaining: number
  totalUsed: number
  plan: PlanId
  purchasedAt: number | null
}

export const PLAN_CONFIG: Record<
  PlanId,
  {
    credits: number
    name: string
    price: number
    description: string
  }
> = {
  free: {
    credits: 5,
    name: '무료',
    price: 0,
    description: '처음 5회 무료 체험',
  },
  starter: {
    credits: 20,
    name: '스타터',
    price: 3000,
    description: '20회 이용권',
  },
  standard: {
    credits: 50,
    name: '스탠다드',
    price: 7000,
    description: '50회 이용권',
  },
}

function getInitialCredits(): CreditInfo {
  return {
    remaining: PLAN_CONFIG.free.credits,
    totalUsed: 0,
    plan: 'free',
    purchasedAt: null,
  }
}

function normalizeCredits(value: Partial<CreditInfo> | null | undefined): CreditInfo {
  const initial = getInitialCredits()
  return {
    remaining: typeof value?.remaining === 'number' ? value.remaining : initial.remaining,
    totalUsed: typeof value?.totalUsed === 'number' ? value.totalUsed : initial.totalUsed,
    plan: value?.plan && value.plan in PLAN_CONFIG ? value.plan : initial.plan,
    purchasedAt: typeof value?.purchasedAt === 'number' ? value.purchasedAt : null,
  }
}

function emitCreditsChanged() {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new Event(CREDIT_EVENT))
}

export function getCredits(): CreditInfo {
  if (typeof window === 'undefined') return getInitialCredits()

  try {
    const raw = localStorage.getItem(CREDIT_KEY)
    if (!raw) {
      const initial = getInitialCredits()
      localStorage.setItem(CREDIT_KEY, JSON.stringify(initial))
      return initial
    }

    const parsed = normalizeCredits(JSON.parse(raw))
    localStorage.setItem(CREDIT_KEY, JSON.stringify(parsed))
    return parsed
  } catch {
    const initial = getInitialCredits()
    localStorage.setItem(CREDIT_KEY, JSON.stringify(initial))
    return initial
  }
}

export function saveCredits(info: CreditInfo): CreditInfo {
  const normalized = normalizeCredits(info)
  if (typeof window === 'undefined') return normalized
  localStorage.setItem(CREDIT_KEY, JSON.stringify(normalized))
  emitCreditsChanged()
  return normalized
}

export function hasCredits(): boolean {
  return getCredits().remaining > 0
}

export function useCredit(count = 1): CreditInfo | null {
  const current = getCredits()
  if (count <= 0) return current
  if (current.remaining < count) return null

  return saveCredits({
    ...current,
    remaining: current.remaining - count,
    totalUsed: current.totalUsed + count,
  })
}

export function addCredits(plan: Exclude<PlanId, 'free'>): CreditInfo {
  const current = getCredits()
  const config = PLAN_CONFIG[plan]

  return saveCredits({
    remaining: current.remaining + config.credits,
    totalUsed: current.totalUsed,
    plan,
    purchasedAt: Date.now(),
  })
}

export function getCreditDisplay(info = getCredits()): string {
  const planName = PLAN_CONFIG[info.plan]?.name ?? info.plan
  return `${planName} · ${info.remaining}회 남음`
}

export function subscribeCredits(callback: (info: CreditInfo) => void): () => void {
  if (typeof window === 'undefined') return () => {}

  const onChange = () => callback(getCredits())
  const onStorage = (event: StorageEvent) => {
    if (event.key === CREDIT_KEY) onChange()
  }

  window.addEventListener(CREDIT_EVENT, onChange)
  window.addEventListener('storage', onStorage)

  return () => {
    window.removeEventListener(CREDIT_EVENT, onChange)
    window.removeEventListener('storage', onStorage)
  }
}
