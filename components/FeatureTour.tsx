'use client'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const TOUR_KEY = 'mt-feature-tour-done'

const STEPS = [
  {
    icon: '📸',
    title: '사진으로 풀기',
    desc: '수학 문제를 카메라로 촬영하면\nAI가 단계별로 풀이해줘요',
    color: '#10B981',
  },
  {
    icon: '📚',
    title: '문제은행',
    desc: '학년·단원별 맞춤 연습문제로\n실력을 쑥쑥 키워요',
    color: '#8B5CF6',
  },
  {
    icon: '📊',
    title: '진도 추적',
    desc: 'XP, 배지, 정답률로\n나의 성장을 확인해요',
    color: '#F59E0B',
  },
]

export default function FeatureTour() {
  const [show, setShow] = useState(false)
  const [step, setStep] = useState(0)

  useEffect(() => {
    try {
      if (!localStorage.getItem(TOUR_KEY)) {
        // 온보딩 프로필 설정 후에만 표시
        const profile = localStorage.getItem('mt-profile')
        if (profile) {
          setShow(true)
        }
      }
    } catch {}
  }, [])

  const handleNext = () => {
    if (step < STEPS.length - 1) {
      setStep(step + 1)
    } else {
      handleClose()
    }
  }

  const handleClose = () => {
    try {
      localStorage.setItem(TOUR_KEY, '1')
    } catch {}
    setShow(false)
  }

  if (!show) return null

  const current = STEPS[step]

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 100000,
          background: 'rgba(0,0,0,0.6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
        }}
        onClick={(e) => e.target === e.currentTarget && handleClose()}
        role="dialog"
        aria-modal="true"
        aria-label="기능 소개"
      >
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
          style={{
            background: 'white',
            borderRadius: 24,
            padding: '32px 24px 24px',
            maxWidth: 340,
            width: '100%',
            textAlign: 'center',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          }}
        >
          {/* Progress dots */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginBottom: 24 }}>
            {STEPS.map((_, i) => (
              <div
                key={i}
                style={{
                  width: i === step ? 20 : 6,
                  height: 6,
                  borderRadius: 3,
                  background: i <= step ? current.color : '#E5E7EB',
                  transition: 'all 0.3s ease',
                }}
              />
            ))}
          </div>

          {/* Icon */}
          <div
            style={{
              width: 80,
              height: 80,
              borderRadius: 20,
              background: `${current.color}15`,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 40,
              marginBottom: 20,
            }}
          >
            {current.icon}
          </div>

          {/* Title */}
          <h2
            style={{
              fontSize: 22,
              fontWeight: 800,
              color: '#111827',
              marginBottom: 8,
            }}
          >
            {current.title}
          </h2>

          {/* Description */}
          <p
            style={{
              fontSize: 14,
              color: '#6B7280',
              lineHeight: 1.7,
              whiteSpace: 'pre-line',
              marginBottom: 28,
            }}
          >
            {current.desc}
          </p>

          {/* Buttons */}
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={handleClose}
              aria-label="소개 건너뛰기"
              style={{
                flex: 1,
                padding: '12px',
                borderRadius: 14,
                border: '1.5px solid #E5E7EB',
                background: 'white',
                color: '#9CA3AF',
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              건너뛰기
            </button>
            <button
              onClick={handleNext}
              aria-label={step < STEPS.length - 1 ? '다음 소개' : '시작하기'}
              style={{
                flex: 2,
                padding: '12px',
                borderRadius: 14,
                border: 'none',
                background: current.color,
                color: 'white',
                fontSize: 14,
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: `0 4px 14px ${current.color}40`,
              }}
            >
              {step < STEPS.length - 1 ? '다음 →' : '시작하기! 🚀'}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
