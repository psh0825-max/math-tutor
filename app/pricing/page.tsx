'use client'

import { useEffect, useMemo, useState } from 'react'
import { ANONYMOUS, loadTossPayments } from '@tosspayments/tosspayments-sdk'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import BottomNav from '@/components/BottomNav'
import { CreditInfo, PLAN_CONFIG, getCredits, subscribeCredits, type PlanId } from '@/lib/credits'
import { TOSS_CLIENT_KEY, createOrderId, formatPrice, savePendingPayment } from '@/lib/payments'

type PaidPlanId = Exclude<PlanId, 'free'>

const PLAN_ORDER: PlanId[] = ['free', 'starter', 'standard']

export default function PricingPage() {
  const router = useRouter()
  const [creditInfo, setCreditInfo] = useState<CreditInfo>(getCredits())
  const [loadingPlan, setLoadingPlan] = useState<PaidPlanId | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    setCreditInfo(getCredits())
    return subscribeCredits(setCreditInfo)
  }, [])

  const plans = useMemo(
    () =>
      PLAN_ORDER.map((planId) => ({
        id: planId,
        ...PLAN_CONFIG[planId],
      })),
    []
  )

  const handleCheckout = async (planId: PaidPlanId) => {
    const plan = PLAN_CONFIG[planId]
    const orderId = createOrderId(planId)

    setLoadingPlan(planId)
    setError('')

    try {
      savePendingPayment({
        orderId,
        planId,
        amount: plan.price,
        createdAt: Date.now(),
      })

      const tossPayments = await loadTossPayments(TOSS_CLIENT_KEY)
      const payment = tossPayments.payment({ customerKey: ANONYMOUS })

      await payment.requestPayment({
        method: 'CARD',
        amount: {
          currency: 'KRW',
          value: plan.price,
        },
        orderId,
        orderName: `수학친구 ${plan.name} ${plan.credits}회 크레딧`,
        successUrl: `${window.location.origin}/payments/success`,
        failUrl: `${window.location.origin}/payments/fail`,
        customerName: '수학친구 사용자',
      })
    } catch (paymentError: any) {
      const code = paymentError?.code ?? ''
      if (code !== 'USER_CANCEL') {
        setError(paymentError?.message || '결제창을 열지 못했습니다. 잠시 후 다시 시도해 주세요.')
      }
      setLoadingPlan(null)
    }
  }

  return (
    <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column', paddingBottom: 60 }}>
      <header
        style={{
          padding: '14px 16px',
          background: 'var(--card)',
          borderBottom: '1px solid var(--border)',
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <button
          onClick={() => router.back()}
          aria-label="뒤로 가기"
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontSize: 18,
            color: 'var(--text-sec)',
            padding: 4,
          }}
        >
          ←
        </button>
        <h1 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text)' }}>크레딧 충전</h1>
      </header>

      <div style={{ flex: 1, overflow: 'auto', padding: 16 }}>
        <section
          style={{
            background: 'linear-gradient(135deg, rgba(16,185,129,0.14), rgba(59,130,246,0.08))',
            border: '1px solid rgba(16,185,129,0.25)',
            borderRadius: 20,
            padding: 20,
            marginBottom: 20,
          }}
        >
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>현재 보유 크레딧</div>
          <div style={{ fontSize: 28, fontWeight: 900, color: 'var(--text)' }}>{creditInfo.remaining}회</div>
          <div style={{ fontSize: 13, color: 'var(--text-sec)', marginTop: 6 }}>
            현재 플랜: {PLAN_CONFIG[creditInfo.plan].name}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 10 }}>
            AI 채팅과 사진 풀이 요청 1회마다 크레딧 1회가 차감됩니다.
          </div>
        </section>

        {error && (
          <div
            style={{
              background: 'var(--red-bg)',
              border: '1px solid var(--red)',
              borderRadius: 14,
              padding: '12px 14px',
              color: 'var(--red)',
              fontSize: 13,
              fontWeight: 600,
              marginBottom: 16,
            }}
          >
            {error}
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {plans.map((plan, index) => {
            const isFree = plan.id === 'free'
            const isHighlight = plan.id === 'standard'
            const disabled = isFree || loadingPlan !== null

            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.08 }}
                style={{
                  background: 'var(--card)',
                  border: isHighlight ? '2px solid var(--primary)' : '1px solid var(--border)',
                  borderRadius: 20,
                  padding: 20,
                  position: 'relative',
                  boxShadow: isHighlight ? '0 6px 20px var(--primary-glow)' : 'var(--shadow)',
                }}
              >
                {isHighlight && (
                  <div
                    style={{
                      position: 'absolute',
                      top: -10,
                      right: 16,
                      background: 'var(--primary-gradient)',
                      color: 'white',
                      fontSize: 10,
                      fontWeight: 700,
                      padding: '4px 12px',
                      borderRadius: 999,
                    }}
                  >
                    추천
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginBottom: 14 }}>
                  <div>
                    <div style={{ fontSize: 20, fontWeight: 900, color: 'var(--text)' }}>{plan.name}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-sec)', marginTop: 4 }}>{plan.description}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 26, fontWeight: 900, color: isHighlight ? 'var(--primary)' : 'var(--text)' }}>
                      {isFree ? '무료' : formatPrice(plan.price)}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{plan.credits}회 제공</div>
                  </div>
                </div>

                <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 8 }}>
                  <li style={{ fontSize: 13, color: 'var(--text-sec)' }}>AI 채팅 1회 = 1크레딧</li>
                  <li style={{ fontSize: 13, color: 'var(--text-sec)' }}>사진 풀이 1회 = 1크레딧</li>
                  <li style={{ fontSize: 13, color: 'var(--text-sec)' }}>결제 후 현재 잔여 크레딧에 바로 합산</li>
                </ul>

                <button
                  onClick={() => {
                    if (isFree) return
                    handleCheckout(plan.id as PaidPlanId)
                  }}
                  disabled={disabled}
                  style={{
                    width: '100%',
                    marginTop: 16,
                    padding: '13px 14px',
                    borderRadius: 14,
                    border: 'none',
                    fontSize: 14,
                    fontWeight: 800,
                    cursor: disabled ? 'default' : 'pointer',
                    background: isFree ? 'var(--bg2)' : 'var(--primary-gradient)',
                    color: isFree ? 'var(--text-sec)' : 'white',
                    opacity: disabled && !isFree ? 0.6 : 1,
                  }}
                >
                  {isFree
                    ? '기본 제공 플랜'
                    : loadingPlan === plan.id
                      ? '결제창 여는 중...'
                      : `${plan.name} 결제하기`}
                </button>
              </motion.div>
            )
          })}
        </div>

        <div
          style={{
            marginTop: 20,
            background: 'var(--card)',
            border: '1px solid var(--border)',
            borderRadius: 16,
            padding: 16,
            fontSize: 12,
            color: 'var(--text-sec)',
            lineHeight: 1.7,
          }}
        >
          결제 전 안내: 환불 기준은 <a href="/refund" style={{ color: 'var(--primary)' }}>환불정책</a>과 이용약관을 따릅니다.
          테스트 결제용 클라이언트 키가 연결되어 있으며, 실제 승인을 위해 서버에 `TOSS_PAYMENTS_SECRET_KEY`가 필요합니다.
        </div>
      </div>

      <BottomNav />
    </div>
  )
}
