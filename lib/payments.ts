import { PlanId, PLAN_CONFIG } from '@/lib/credits'

const PENDING_PAYMENT_KEY = 'mt-pending-payment'
const CONFIRMED_PAYMENT_KEY = 'mt-confirmed-payments'

export const TOSS_CLIENT_KEY = 'test_ck_ex6BJGQOVDxX2pZp5QMRVW4w2zNb'

export interface PendingPayment {
  orderId: string
  planId: Exclude<PlanId, 'free'>
  amount: number
  createdAt: number
}

function canUseBrowserStorage() {
  return typeof window !== 'undefined'
}

export function createOrderId(planId: Exclude<PlanId, 'free'>): string {
  const suffix = Math.random().toString(36).slice(2, 10)
  return `mt_${planId}_${Date.now()}_${suffix}`
}

export function formatPrice(price: number): string {
  return `${price.toLocaleString('ko-KR')}원`
}

export function savePendingPayment(payment: PendingPayment) {
  if (!canUseBrowserStorage()) return
  sessionStorage.setItem(PENDING_PAYMENT_KEY, JSON.stringify(payment))
}

export function getPendingPayment(): PendingPayment | null {
  if (!canUseBrowserStorage()) return null

  try {
    const raw = sessionStorage.getItem(PENDING_PAYMENT_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as PendingPayment
    if (!parsed?.orderId || !parsed?.planId || !PLAN_CONFIG[parsed.planId]) return null
    return parsed
  } catch {
    return null
  }
}

export function clearPendingPayment() {
  if (!canUseBrowserStorage()) return
  sessionStorage.removeItem(PENDING_PAYMENT_KEY)
}

export function markPaymentConfirmed(paymentKey: string) {
  if (!canUseBrowserStorage()) return
  const keys = getConfirmedPaymentKeys()
  if (keys.includes(paymentKey)) return
  localStorage.setItem(CONFIRMED_PAYMENT_KEY, JSON.stringify([...keys, paymentKey]))
}

export function isPaymentConfirmed(paymentKey: string): boolean {
  return getConfirmedPaymentKeys().includes(paymentKey)
}

function getConfirmedPaymentKeys(): string[] {
  if (!canUseBrowserStorage()) return []

  try {
    const raw = localStorage.getItem(CONFIRMED_PAYMENT_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((value) => typeof value === 'string') : []
  } catch {
    return []
  }
}
